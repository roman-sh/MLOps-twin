#!/bin/bash

# Set the 'errexit' option to make sure the script will exit immediately
# if a command fails. This is a best practice for robust scripting.
set -o errexit

echo "🚀 Starting deployment script..."

# Clean up previous build artifacts
echo "🧹 Cleaning up old build artifacts..."
rm -rf dist
rm -rf lambda-package
rm -f lambda-deployment.zip

echo "✅ Cleanup complete."

# Compile TypeScript to JavaScript (creates dist/)
echo "📦 Compiling TypeScript..."
npm run build
echo "✅ Compilation complete."

# Prepare the deployment package directory
echo "🚚 Preparing deployment package..."
mkdir lambda-package
# Note: On macOS/BSD `cp`, a trailing slash on the source directory
# copies its contents, not the directory itself. We omit it to ensure
# the 'dist' and 'prompts' directories are created at the destination.
cp -R dist lambda-package/
cp -R prompts lambda-package/

# Copy package.json to install dependencies from
cp package.json package-lock.json lambda-package/

# Navigate into the package directory and install ONLY production dependencies
# Using 'npm ci' for a clean, deterministic install from the lock file
cd lambda-package
echo " installing production dependencies..."
npm ci --omit=dev
cd ..

echo "✅ Deployment package prepared."

# Create the final zip file
echo "📦 Creating zip file..."
cd lambda-package
zip --recurse-paths --quiet ../lambda-deployment.zip .
cd ..

# Get the size of the zip file to display
SIZE_MB=$(du -sh lambda-deployment.zip | cut -f1)
echo "✅ Created lambda-deployment.zip (${SIZE_MB})"
