
const AWS_SERVICES = [
    // COMPUTE
    {
        id: "ec2",
        name: "Amazon EC2",
        category: "Compute",
        status: "active"
    },
    {
        id: "lambda",
        name: "AWS Lambda",
        category: "Compute",
        status: "planned"
    },
    {
        id: "ecs",
        name: "Amazon ECS",
        category: "Compute",
        status: "planned"
    },
    {
        id: "eks",
        name: "Amazon EKS",
        category: "Compute",
        status: "planned"
    },
    {
        id: "autoscaling",
        name: "EC2 Auto Scaling",
        category: "Compute",
        status: "planned"
    },

    // STORAGE
    {
        id: "ebs",
        name: "Amazon EBS",
        category: "Storage",
        status: "active"
    },
    {
        id: "s3",
        name: "Amazon S3",
        category: "Storage",
        status: "planned"
    },
    {
        id: "efs",
        name: "Amazon EFS",
        category: "Storage",
        status: "planned"
    },
    {
        id: "fsx",
        name: "Amazon FSx",
        category: "Storage",
        status: "planned"
    },

    // DATABASES
    {
        id: "rds",
        name: "Amazon RDS",
        category: "Database",
        status: "planned"
    },
    {
        id: "aurora",
        name: "Amazon Aurora",
        category: "Database",
        status: "planned"
    },
    {
        id: "dynamodb",
        name: "Amazon DynamoDB",
        category: "Database",
        status: "planned"
    },
    {
        id: "elasticache",
        name: "Amazon ElastiCache",
        category: "Database",
        status: "planned"
    },

    // NETWORKING
    {
        id: "vpc",
        name: "Amazon VPC",
        category: "Networking",
        status: "planned"
    },
    {
        id: "nat-gateway",
        name: "NAT Gateway",
        category: "Networking",
        status: "planned"
    },
    {
        id: "elastic-ip",
        name: "Elastic IP",
        category: "Networking",
        status: "planned"
    },
    {
        id: "alb",
        name: "Application Load Balancer",
        category: "Networking",
        status: "planned"
    },
    {
        id: "nlb",
        name: "Network Load Balancer",
        category: "Networking",
        status: "planned"
    },
    {
        id: "data-transfer",
        name: "Data Transfer",
        category: "Networking",
        status: "planned"
    },

    // CONTAINERS AND REGISTRY
    {
        id: "ecr",
        name: "Amazon ECR",
        category: "Containers",
        status: "planned"
    },

    // DNS AND CONTENT DELIVERY
    {
        id: "route53",
        name: "Amazon Route 53",
        category: "DNS and Content Delivery",
        status: "planned"
    },
    {
        id: "cloudfront",
        name: "Amazon CloudFront",
        category: "DNS and Content Delivery",
        status: "planned"
    },

    // MONITORING AND LOGGING
    {
        id: "cloudwatch",
        name: "Amazon CloudWatch",
        category: "Monitoring",
        status: "planned"
    },
    {
        id: "cloudtrail",
        name: "AWS CloudTrail",
        category: "Monitoring",
        status: "planned"
    },
    {
        id: "xray",
        name: "AWS X-Ray",
        category: "Monitoring",
        status: "planned"
    },

    // SECURITY
    {
        id: "kms",
        name: "AWS KMS",
        category: "Security",
        status: "planned"
    },
    {
        id: "secrets-manager",
        name: "AWS Secrets Manager",
        category: "Security",
        status: "planned"
    },
    {
        id: "waf",
        name: "AWS WAF",
        category: "Security",
        status: "planned"
    },

    // MESSAGING AND INTEGRATION
    {
        id: "sqs",
        name: "Amazon SQS",
        category: "Messaging",
        status: "planned"
    },
    {
        id: "sns",
        name: "Amazon SNS",
        category: "Messaging",
        status: "planned"
    },
    {
        id: "eventbridge",
        name: "Amazon EventBridge",
        category: "Messaging",
        status: "planned"
    }
];

function getAllServices() {
    return AWS_SERVICES;
}

function getServiceById(serviceId) {
    return AWS_SERVICES.find(
        service => service.id === serviceId
    );
}

function getServicesByCategory(category) {
    return AWS_SERVICES.filter(
        service => service.category === category
    );
}

function getActiveServices() {
    return AWS_SERVICES.filter(
        service => service.status === "active"
    );
}

module.exports = {
    AWS_SERVICES,
    getAllServices,
    getServiceById,
    getServicesByCategory,
    getActiveServices
};
