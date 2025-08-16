@echo off
echo Creating S3 bucket...
aws s3 mb s3://excel-to-estate-app --region us-east-1

echo Uploading files...
aws s3 sync ./out s3://excel-to-estate-app --delete

echo Configuring website hosting...
aws s3 website s3://excel-to-estate-app --index-document index.html --error-document 404.html

echo Setting public access...
aws s3api put-bucket-policy --bucket excel-to-estate-app --policy "{\"Version\":\"2012-10-17\",\"Statement\":[{\"Sid\":\"PublicReadGetObject\",\"Effect\":\"Allow\",\"Principal\":\"*\",\"Action\":\"s3:GetObject\",\"Resource\":\"arn:aws:s3:::excel-to-estate-app/*\"}]}"

echo Done! Website URL: http://excel-to-estate-app.s3-website-us-east-1.amazonaws.com