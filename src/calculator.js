const {
    getEc2HourlyPrice,
    getEbsGp3Price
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
    } else {
        ec2 = data.resources.ec2 || { enabled: false };
        ebs = data.resources.ebs || { enabled: false };
    }

    const ec2Enabled = ec2.enabled === true;
    const ebsEnabled = ebs.enabled === true;

    if (!ec2Enabled && !ebsEnabled) {
        throw new Error("Select at least one resource to calculate");
    }

    let computeCost = 0;
    let storageCost = 0;

    let hourlyPrice = null;
    let storagePricePerGB = null;

    let region = "us-east-1";
    let effectiveDate = null;
    let storageEffectiveDate = null;

    // Calculate EC2 independently.
    if (ec2Enabled) {
        const instanceType = String(ec2.instanceType || "").trim();
        const instanceCount = Number(ec2.instanceCount);

        // Temporary debugging information.
        console.log(
            "DEBUG instanceType:",
            JSON.stringify(instanceType)
        );

        console.log(
            "DEBUG supported instances:",
            SUPPORTED_INSTANCES
        );

        console.log(
            "DEBUG instance match:",
            SUPPORTED_INSTANCES.includes(instanceType)
        );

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

    const totalCost = computeCost + storageCost;

    return {
        computeCost: computeCost.toFixed(2),
        storageCost: storageCost.toFixed(2),
        totalCost: totalCost.toFixed(2),
        hourlyPrice,
        storagePricePerGB,
        region,
        effectiveDate,
        storageEffectiveDate
    };
}

module.exports = calculateCloudCost;