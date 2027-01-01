const {
    getEc2HourlyPrice,
    getEbsGp3Price,
    getS3StandardPrice
} = require("./services/awsPricing");

const HOURS_PER_MONTH = 730;

const SUPPORTED_INSTANCES = [
    "t3.micro",
    "t3.small",
    "t3.medium",
    "t3.large",
    "t3.xlarge"
];

async function calculateCloudCost(data) {
    let ec2;
    let ebs;
    let s3;

    // Support the existing request format.
    if (!data.resources) {
        ec2 = {
            enabled: true,
            instanceType: data.instanceType,
            instanceCount: Number(data.instanceCount)
        };

        ebs = {
            enabled: true,
            storage: Number(data.storage),
            volumeCount: 1
        };

        s3 = { enabled: false };
    } else {
        ec2 = data.resources.ec2 || { enabled: false };
        ebs = data.resources.ebs || { enabled: false };
        s3 = data.resources.s3 || { enabled: false };
    }

    const ec2Enabled = ec2.enabled === true;
    const ebsEnabled = ebs.enabled === true;
    const s3Enabled = s3.enabled === true;

    if (!ec2Enabled && !ebsEnabled && !s3Enabled) {
        throw new Error("Select at least one resource to calculate");
    }

    let computeCost = 0;
    let storageCost = 0;
    let s3StorageCost = 0;

    let hourlyPrice = null;
    let storagePricePerGB = null;
    let s3PricePerGBMonth = null;

    let region = "us-east-1";
    let effectiveDate = null;
    let storageEffectiveDate = null;
    let s3EffectiveDate = null;

    // Calculate EC2 independently.
    if (ec2Enabled) {
        const instanceType = String(ec2.instanceType || "").trim();
        const instanceCount = Number(ec2.instanceCount);

        if (!SUPPORTED_INSTANCES.includes(instanceType)) {
            throw new Error("Invalid instance type");
        }

        if (
            !Number.isInteger(instanceCount) ||
            instanceCount < 1
        ) {
            throw new Error("Invalid quantity or storage value");
        }

        const instancePricing = await getEc2HourlyPrice(instanceType);

        hourlyPrice = instancePricing.hourlyPrice;
        region = instancePricing.region || region;
        effectiveDate = instancePricing.effectiveDate;

        computeCost =
            hourlyPrice * HOURS_PER_MONTH * instanceCount;
    }

    // Calculate EBS independently.
    if (ebsEnabled) {
        const storage = Number(ebs.storage);
        const volumeCount = Number(ebs.volumeCount ?? 1);

        if (
            !Number.isFinite(storage) ||
            storage < 0 ||
            !Number.isInteger(volumeCount) ||
            volumeCount < 1
        ) {
            throw new Error("Invalid quantity or storage value");
        }

        const storagePricing = await getEbsGp3Price();

        storagePricePerGB = storagePricing.pricePerGBMonth;
        storageEffectiveDate = storagePricing.effectiveDate;

        storageCost =
            storage * volumeCount * storagePricePerGB;
    }

    // Calculate S3 Standard independently.
    if (s3Enabled) {
        const storage = Number(s3.storage);

        if (
            !Number.isFinite(storage) ||
            storage <= 0
        ) {
            throw new Error("Invalid S3 storage value");
        }

        const s3Pricing = await getS3StandardPrice();

        s3PricePerGBMonth = s3Pricing.pricePerGBMonth;
        s3EffectiveDate = s3Pricing.effectiveDate;

        s3StorageCost =
            storage * s3PricePerGBMonth;
    }

    const totalCost =
        computeCost + storageCost + s3StorageCost;

    return {
        computeCost: computeCost.toFixed(2),
        storageCost: storageCost.toFixed(2),
        s3StorageCost: s3StorageCost.toFixed(2),
        totalCost: totalCost.toFixed(2),

        hourlyPrice,
        storagePricePerGB,
        s3PricePerGBMonth,

        region,
        effectiveDate,
        storageEffectiveDate,
        s3EffectiveDate
    };
}

module.exports = calculateCloudCost;