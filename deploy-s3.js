const { S3Client, CreateBucketCommand, PutBucketWebsiteCommand, PutBucketPolicyCommand } = require("@aws-sdk/client-s3");
const { Upload } = require("@aws-sdk/lib-storage");
const fs = require("fs");
const path = require("path");
const mime = require("mime-types");

const bucketName = "excel-to-estate-app";
const region = "us-east-1";

const s3Client = new S3Client({
  region: region,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

async function createBucket() {
  try {
    await s3Client.send(new CreateBucketCommand({ Bucket: bucketName }));
    console.log(`Bucket ${bucketName} created`);
  } catch (error) {
    if (error.name === "BucketAlreadyOwnedByYou") {
      console.log(`Bucket ${bucketName} already exists`);
    } else {
      throw error;
    }
  }
}

async function configureBucketWebsite() {
  const websiteConfig = {
    Bucket: bucketName,
    WebsiteConfiguration: {
      IndexDocument: { Suffix: "index.html" },
      ErrorDocument: { Key: "404.html" },
    },
  };
  
  await s3Client.send(new PutBucketWebsiteCommand(websiteConfig));
  console.log("Website configuration set");
}

async function setBucketPolicy() {
  const policy = {
    Version: "2012-10-17",
    Statement: [
      {
        Sid: "PublicReadGetObject",
        Effect: "Allow",
        Principal: "*",
        Action: "s3:GetObject",
        Resource: `arn:aws:s3:::${bucketName}/*`,
      },
    ],
  };

  await s3Client.send(new PutBucketPolicyCommand({
    Bucket: bucketName,
    Policy: JSON.stringify(policy),
  }));
  console.log("Bucket policy set for public access");
}

async function uploadFile(filePath, key) {
  const fileStream = fs.createReadStream(filePath);
  const contentType = mime.lookup(filePath) || "application/octet-stream";

  const upload = new Upload({
    client: s3Client,
    params: {
      Bucket: bucketName,
      Key: key,
      Body: fileStream,
      ContentType: contentType,
    },
  });

  await upload.done();
}

async function uploadDirectory(dirPath, prefix = "") {
  const files = fs.readdirSync(dirPath);
  
  for (const file of files) {
    const filePath = path.join(dirPath, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      await uploadDirectory(filePath, `${prefix}${file}/`);
    } else {
      const key = `${prefix}${file}`;
      await uploadFile(filePath, key);
      console.log(`Uploaded: ${key}`);
    }
  }
}

async function deploy() {
  try {
    console.log("Creating S3 bucket...");
    await createBucket();
    
    console.log("Configuring website hosting...");
    await configureBucketWebsite();
    
    console.log("Setting bucket policy...");
    await setBucketPolicy();
    
    console.log("Uploading files...");
    await uploadDirectory("./out");
    
    console.log(`\nDeployment complete!`);
    console.log(`Website URL: http://${bucketName}.s3-website-${region}.amazonaws.com`);
  } catch (error) {
    console.error("Deployment failed:", error);
  }
}

deploy();