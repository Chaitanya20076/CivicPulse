
const axios = require("axios");
const sharp = require("sharp");

const STAC_URL =
  process.env.MPC_STAC_URL ||
  "https://planetarycomputer.microsoft.com/api/stac/v1";

const DATA_URL =
  process.env.MPC_DATA_URL ||
  "https://planetarycomputer.microsoft.com/api/data/v1";

const COLLECTION = "sentinel-2-l2a";

const MAX_CLOUD = Number(
  process.env.MPC_MAX_CLOUD_COVER || 20
);

const SIZE = Math.max(
  64,
  Math.min(
    256,
    Number(process.env.MPC_PREVIEW_SIZE || 128)
  )
);

const VALID_SCL_CLASSES = new Set([4, 5, 6]);

const MIN_VALID_PERCENTAGE = 30;
const PIXEL_DIFFERENCE_THRESHOLD = 30;
const CHANGE_PERCENTAGE_THRESHOLD = 15;

function getDateWindows() {
  const now = new Date();

  const daysAgo = (days) => {
    const date = new Date(now);
    date.setUTCDate(date.getUTCDate() - days);
    return date.toISOString();
  };

  return {
    baseline: `${daysAgo(365)}/${daysAgo(180)}`,
    recent: `${daysAgo(180)}/${now.toISOString()}`,
  };
}

function createBbox(latitude, longitude) {
  const latOffset = 0.0009;

  const lonOffset =
    0.0009 /
    Math.max(
      0.2,
      Math.cos((latitude * Math.PI) / 180)
    );

  return [
    longitude - lonOffset,
    latitude - latOffset,
    longitude + lonOffset,
    latitude + latOffset,
  ];
}

async function searchBestScene(bbox, datetime) {
  const response = await axios.post(
    `${STAC_URL}/search`,
    {
      collections: [COLLECTION],
      bbox,
      datetime,
      limit: 50,
      query: {
        "eo:cloud_cover": {
          lt: MAX_CLOUD,
        },
      },
    },
    {
      timeout: 45000,
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const features = response.data?.features || [];

  return (
    features
      .filter(
        (item) =>
          item.assets?.visual &&
          item.assets?.SCL
      )
      .sort(
        (a, b) =>
          Number(
            a.properties?.["eo:cloud_cover"] ?? 100
          ) -
          Number(
            b.properties?.["eo:cloud_cover"] ?? 100
          )
      )[0] || null
  );
}

function buildPreviewUrl({
  item,
  bbox,
  asset,
  assetBidx,
  rescale,
}) {
  const params = new URLSearchParams({
    collection: COLLECTION,
    item: item.id,
    assets: asset,
    asset_bidx: assetBidx,
    bbox: bbox.join(","),
    width: String(SIZE),
    height: String(SIZE),
    format: "png",
    resampling: "nearest",
  });

  if (rescale) {
    params.set("rescale", rescale);
  }

  return (
    `${DATA_URL}/item/preview.png?` +
    params.toString()
  );
}

async function downloadImage(url) {
  const response = await axios.get(url, {
    responseType: "arraybuffer",
    timeout: 90000,
    maxContentLength: 10 * 1024 * 1024,
    maxBodyLength: 10 * 1024 * 1024,
    validateStatus: (status) =>
      status >= 200 && status < 300,
  });

  const contentType = String(
    response.headers["content-type"] || ""
  )
    .split(";")[0]
    .trim()
    .toLowerCase();

  if (!contentType.startsWith("image/")) {
    throw new Error(
      `MPC returned an unexpected content type: ${contentType || "unknown"}`
    );
  }

  return Buffer.from(response.data);
}

async function downloadRgbPreview(item, bbox) {
  const url = buildPreviewUrl({
    item,
    bbox,
    asset: "visual",
    assetBidx: "visual|1,2,3",
  });

  const buffer = await downloadImage(url);

  const result = await sharp(buffer)
    .resize(SIZE, SIZE, {
      fit: "fill",
      kernel: sharp.kernel.nearest,
    })
    .removeAlpha()
    .toColourspace("srgb")
    .raw()
    .toBuffer({
      resolveWithObject: true,
    });

  if (result.info.channels < 3) {
    throw new Error(
      "MPC RGB preview did not contain three colour channels."
    );
  }

  return {
    pixels: result.data,
    width: result.info.width,
    height: result.info.height,
  };
}

async function downloadSclMask(item, bbox) {
  const url = buildPreviewUrl({
    item,
    bbox,
    asset: "SCL",
    assetBidx: "SCL|1",
    rescale: "0,11",
  });

  const buffer = await downloadImage(url);

  const result = await sharp(buffer)
    .resize(SIZE, SIZE, {
      fit: "fill",
      kernel: sharp.kernel.nearest,
    })
    .greyscale()
    .raw()
    .toBuffer({
      resolveWithObject: true,
    });

  const mask = new Uint8Array(
    result.info.width * result.info.height
  );

  let validPixels = 0;
  let cloudPixels = 0;
  let shadowPixels = 0;
  let noDataPixels = 0;
  let otherPixels = 0;

  for (let i = 0; i < result.data.length; i += 1) {
    const intensity = result.data[i];

    const sclClass = Math.max(
      0,
      Math.min(
        11,
        Math.round((intensity / 255) * 11)
      )
    );

    if (VALID_SCL_CLASSES.has(sclClass)) {
      mask[i] = 1;
      validPixels += 1;
    } else {
      mask[i] = 0;

      if ([8, 9, 10].includes(sclClass)) {
        cloudPixels += 1;
      } else if ([2, 3].includes(sclClass)) {
        shadowPixels += 1;
      } else if ([0, 1].includes(sclClass)) {
        noDataPixels += 1;
      } else {
        otherPixels += 1;
      }
    }
  }

  const totalPixels = mask.length;

  return {
    mask,
    totalPixels,
    validPixels,
    validPercentage:
      (validPixels / totalPixels) * 100,
    cloudPercentage:
      (cloudPixels / totalPixels) * 100,
    shadowPercentage:
      (shadowPixels / totalPixels) * 100,
    excludedOtherPercentage:
      (otherPixels / totalPixels) * 100,
    noDataPercentage:
      (noDataPixels / totalPixels) * 100,
  };
}

function compareMaskedPixels(
  baseline,
  recent,
  baselineMask,
  recentMask
) {
  const totalPixels = baselineMask.mask.length;

  let jointlyValid = 0;
  let changedPixels = 0;
  let totalDifference = 0;

  for (let i = 0; i < totalPixels; i += 1) {
    if (
      baselineMask.mask[i] !== 1 ||
      recentMask.mask[i] !== 1
    ) {
      continue;
    }

    jointlyValid += 1;

    const offset = i * 3;

    const redDifference = Math.abs(
      baseline.pixels[offset] -
      recent.pixels[offset]
    );

    const greenDifference = Math.abs(
      baseline.pixels[offset + 1] -
      recent.pixels[offset + 1]
    );

    const blueDifference = Math.abs(
      baseline.pixels[offset + 2] -
      recent.pixels[offset + 2]
    );

    const difference =
      (
        redDifference +
        greenDifference +
        blueDifference
      ) / 3;

    totalDifference += difference;

    if (
      difference >= PIXEL_DIFFERENCE_THRESHOLD
    ) {
      changedPixels += 1;
    }
  }

  if (!jointlyValid) {
    return {
      jointlyValid,
      changedPixelPercentage: null,
      meanPixelDifference: null,
    };
  }

  return {
    jointlyValid,

    jointlyValidPercentage:
      Number(
        (
          (jointlyValid / totalPixels) *
          100
        ).toFixed(2)
      ),

    changedPixelPercentage:
      Number(
        (
          (changedPixels / jointlyValid) *
          100
        ).toFixed(2)
      ),

    meanPixelDifference:
      Number(
        (
          totalDifference / jointlyValid
        ).toFixed(2)
      ),

    pixelThreshold:
      PIXEL_DIFFERENCE_THRESHOLD,
  };
}

function buildObservation(item, mask, bbox) {
  return {
    itemId: item.id,

    previewUrl: buildPreviewUrl({
      item,
      bbox,
      asset: "visual",
      assetBidx: "visual|1,2,3",
    }),

    date:
      item.properties?.datetime || null,

    cloudCover:
      item.properties?.["eo:cloud_cover"] ?? null,

    validPixelPercentage:
      Number(mask.validPercentage.toFixed(2)),

    estimatedCloudPixelPercentage:
      Number(mask.cloudPercentage.toFixed(2)),

    estimatedShadowPixelPercentage:
      Number(mask.shadowPercentage.toFixed(2)),

    excludedNoDataPercentage:
      Number(mask.noDataPercentage.toFixed(2)),

    excludedOtherPercentage:
      Number(
        mask.excludedOtherPercentage.toFixed(2)
      ),
  };
}

function inconclusiveResult({
  message,
  reason,
  bbox,
  baselineItem,
  recentItem,
  baselineMask,
  recentMask,
}) {
  return {
    status: "inconclusive",

    changeDetected: null,

    interpretation: message,

    reason,

    imagery: {
      collection: COLLECTION,

      baseline:
        baselineItem && baselineMask
          ? buildObservation(
              baselineItem,
              baselineMask,
              bbox
            )
          : null,

      recent:
        recentItem && recentMask
          ? buildObservation(
              recentItem,
              recentMask,
              bbox
            )
          : null,
    },

    location: {
      bbox,
    },

    limitations: [
      "Cloud, cloud shadow, dark-area, defective, no-data and unclassified pixels are excluded from the comparison.",
      "Insufficient clear pixels means the system cannot determine whether change occurred.",
      "Sentinel-2 RGB comparison is a screening indicator, not proof of a civic issue.",
    ],
  };
}

async function verifySatelliteChange({
  latitude,
  longitude,
}) {
  const lat = Number(latitude);
  const lon = Number(longitude);

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    throw new Error(
      "Valid latitude and longitude are required."
    );
  }

  const bbox = createBbox(lat, lon);
  const windows = getDateWindows();

  const [baselineItem, recentItem] =
    await Promise.all([
      searchBestScene(bbox, windows.baseline),
      searchBestScene(bbox, windows.recent),
    ]);

  if (!baselineItem || !recentItem) {
    return {
      status: "insufficient-imagery",

      changeDetected: null,

      interpretation:
        "Two suitable satellite observations could not be found.",

      baselineAvailable: Boolean(baselineItem),
      recentAvailable: Boolean(recentItem),

      collection: COLLECTION,

      location: {
        latitude: lat,
        longitude: lon,
        bbox,
      },
    };
  }

  if (baselineItem.id === recentItem.id) {
    throw new Error(
      "The satellite catalogue returned the same scene for both periods."
    );
  }

  const [
    baselineRgb,
    recentRgb,
    baselineMask,
    recentMask,
  ] = await Promise.all([
    downloadRgbPreview(baselineItem, bbox),
    downloadRgbPreview(recentItem, bbox),
    downloadSclMask(baselineItem, bbox),
    downloadSclMask(recentItem, bbox),
  ]);

  const baselineClear =
    baselineMask.validPercentage >=
    MIN_VALID_PERCENTAGE;

  const recentClear =
    recentMask.validPercentage >=
    MIN_VALID_PERCENTAGE;

  if (!baselineClear || !recentClear) {
    const reasons = [];

    if (!baselineClear) {
      reasons.push(
        "The historical observation is obscured or has insufficient valid pixels."
      );
    }

    if (!recentClear) {
      reasons.push(
        "The recent observation is obscured or has insufficient valid pixels."
      );
    }

    return inconclusiveResult({
      message:
        "Satellite comparison is inconclusive because the complaint area is not sufficiently visible.",

      reason: reasons.join(" "),

      bbox,

      baselineItem,
      recentItem,

      baselineMask,
      recentMask,
    });
  }

  const comparison = compareMaskedPixels(
    baselineRgb,
    recentRgb,
    baselineMask,
    recentMask
  );

  // Use the actual image pixel count for the overlap check.
  const minimumJointPixels =
    Math.ceil(
      baselineMask.totalPixels *
      (MIN_VALID_PERCENTAGE / 100)
    );

  if (
    comparison.jointlyValid <
    minimumJointPixels
  ) {
    return inconclusiveResult({
      message:
        "Satellite comparison is inconclusive because too few pixels were clear in both observations.",

      reason:
        "The overlap of valid pixels between the two dates is insufficient.",

      bbox,

      baselineItem,
      recentItem,

      baselineMask,
      recentMask,
    });
  }

  const changeDetected =
    comparison.changedPixelPercentage >=
    CHANGE_PERCENTAGE_THRESHOLD;

  return {
    status: "completed",

    method:
      "sentinel-2-scl-masked-rgb-pixel-difference",

    changeDetected,

    interpretation: changeDetected
      ? "Potential visual change detected in the clear satellite pixels."
      : "No substantial visual difference detected in the clear satellite pixels.",

    comparison: {
      ...comparison,

      thresholdPercentage:
        CHANGE_PERCENTAGE_THRESHOLD,

      minimumValidPercentage:
        MIN_VALID_PERCENTAGE,

      totalPixels:
        baselineMask.totalPixels,
    },

    imagery: {
      collection: COLLECTION,

      baseline: buildObservation(
        baselineItem,
        baselineMask,
        bbox
      ),

      recent: buildObservation(
        recentItem,
        recentMask,
        bbox
      ),
    },

    location: {
      latitude: lat,
      longitude: lon,
      bbox,
    },

    limitations: [
      "SCL masking excludes cloud, cloud shadow, dark-area, defective, no-data and unclassified pixels.",
      "A clear observation does not guarantee that every small ground feature is visible.",
      "Seasonal changes, lighting, atmospheric effects and image alignment can affect RGB differences.",
      "Sentinel-2 has limited resolution for small street-level defects.",
      "A detected change does not establish that a civic complaint is genuine or resolved.",
      "The pixel thresholds are provisional screening settings and require validation.",
    ],
  };
}

module.exports = {
  verifySatelliteChange,
};
