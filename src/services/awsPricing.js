
const {
    PricingClient,
    GetProductsCommand
} = require("@aws-sdk/client-pricing");

const pricingClient = new PricingClient({
    region: "us-east-1"
});

const priceCache = new Map();
const CACHE_DURATION = 60 * 60 * 1000;

async function getEc2HourlyPrice(instanceType) {
    const cacheKey = `ec2-${instanceType}`;
    const cachedPrice = priceCache.get(cacheKey);

    if (cachedPrice && Date.now() - cachedPrice.timestamp < CACHE_DURATION) {
        return cachedPrice.data;
    }

    const command = new GetProductsCommand({
        ServiceCode: "AmazonEC2",
        Filters: [
            { Type: "TERM_MATCH", Field: "location", Value: "US East (N. Virginia)" },
            { Type: "TERM_MATCH", Field: "instanceType", Value: instanceType },
            { Type: "TERM_MATCH", Field: "operatingSystem", Value: "Linux" },
            { Type: "TERM_MATCH", Field: "tenancy", Value: "Shared" },
            { Type: "TERM_MATCH", Field: "preInstalledSw", Value: "NA" },
            { Type: "TERM_MATCH", Field: "capacitystatus", Value: "Used" }
        ],
        MaxResults: 1
    });

    const response = await pricingClient.send(command);

    if (!response.PriceList?.length) {
        throw new Error(`No AWS pricing found for ${instanceType}`);
    }

    const product = JSON.parse(response.PriceList[0]);
    const terms = product.terms?.OnDemand;
    const term = Object.values(terms || {})[0];

    if (!term) {
        throw new Error("On-Demand EC2 pricing not found");
    }

    const dimensions = Object.values(term.priceDimensions || {});
    const hourlyDimension = dimensions.find(item => item.unit === "Hrs");

    if (!hourlyDimension) {
        throw new Error("Hourly EC2 price not found");
    }

    const hourlyPrice = Number(hourlyDimension.pricePerUnit.USD);

    if (!Number.isFinite(hourlyPrice)) {
        throw new Error("Invalid EC2 hourly price");
    }

    const result = {
        instanceType,
        region: "us-east-1",
        hourlyPrice,
        effectiveDate: term.effectiveDate
    };

    priceCache.set(cacheKey, {
        data: result,
        timestamp: Date.now()
    });

    return result;
}

async function getEbsGp3Price() {
    const cacheKey = "ebs-gp3";
    const cachedPrice = priceCache.get(cacheKey);

    if (cachedPrice && Date.now() - cachedPrice.timestamp < CACHE_DURATION) {
        return cachedPrice.data;
    }

    const command = new GetProductsCommand({
        ServiceCode: "AmazonEC2",
        Filters: [
            { Type: "TERM_MATCH", Field: "location", Value: "US East (N. Virginia)" },
            { Type: "TERM_MATCH", Field: "productFamily", Value: "Storage" },
            { Type: "TERM_MATCH", Field: "volumeType", Value: "General Purpose" },
            { Type: "TERM_MATCH", Field: "volumeApiName", Value: "gp3" },
            { Type: "TERM_MATCH", Field: "usagetype", Value: "EBS:VolumeUsage.gp3" }
        ],
        MaxResults: 10
    });

    const response = await pricingClient.send(command);

    if (!response.PriceList?.length) {
        throw new Error("AWS gp3 storage pricing not found");
    }

    for (const item of response.PriceList) {
        const product = JSON.parse(item);

        if (
            product.product?.attributes?.volumeApiName !== "gp3" ||
            product.product?.attributes?.usagetype !== "EBS:VolumeUsage.gp3"
        ) {
            continue;
        }

        const terms = product.terms?.OnDemand || {};

        for (const term of Object.values(terms)) {
            const dimensions = Object.values(term.priceDimensions || {});
            const storageDimension = dimensions.find(
                dimension => dimension.unit === "GB-Mo"
            );

            if (storageDimension) {
                const pricePerGBMonth = Number(
                    storageDimension.pricePerUnit.USD
                );

                if (!Number.isFinite(pricePerGBMonth)) {
                    throw new Error("Invalid AWS gp3 storage price");
                }

                const result = {
                    volumeType: "gp3",
                    region: "us-east-1",
                    pricePerGBMonth,
                    effectiveDate: term.effectiveDate
                };

                priceCache.set(cacheKey, {
                    data: result,
                    timestamp: Date.now()
                });

                return result;
            }
        }
    }

    throw new Error("No valid gp3 GB-month price found");
}

module.exports = {
    getEc2HourlyPrice,
    getEbsGp3Price
};
