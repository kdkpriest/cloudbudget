const {
    getAllServices,
    getServiceById,
    getServicesByCategory,
    getActiveServices
} = require("../src/config/awsServices");

describe("AWS Services Registry", () => {

    test("should return all registered AWS services", () => {
        const services = getAllServices();

        expect(services).toHaveLength(31);
        expect(services.length).toBeGreaterThan(0);
    });

    test("should return a service by its ID", () => {
        const service = getServiceById("ec2");

        expect(service).toBeDefined();
        expect(service.name).toBe("Amazon EC2");
    });

    test("should return undefined for an unknown service ID", () => {
        const service = getServiceById("unknown-service");

        expect(service).toBeUndefined();
    });

    test("should return services by category", () => {
        const services = getServicesByCategory("Compute");

        expect(services.length).toBeGreaterThan(0);
        expect(services.every(service =>
            service.category === "Compute"
        )).toBe(true);
    });

    test("should return only active services", () => {
        const services = getActiveServices();

        expect(services).toHaveLength(3);
        expect(services.map(service => service.id)).toEqual([
            "ec2",
            "ebs",
            "s3"
        ]);
    });

});