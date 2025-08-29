#!/usr/bin/env bash

# Exit on error
set -e

# Configuration variables
DOCKER_REGISTRY="docker-registry.tlmtech.dev"
IMAGE_NAME="cwp-web-app"

# Function to prompt for image tag
prompt_for_image_tag() {
    local default_tag="local"
    local valid_tags=("local" "dev")
    local selected_tag=""
    
    # Display options before reading input
    printf "Please select a Docker image tag:\n"
    printf "1) local (default)\n"
    printf "2) dev\n"
    read -rp "Enter your choice (1-2) or press Enter for default: " choice
    
    case "$choice" in
        "1") selected_tag="local" ;;
        "2") selected_tag="dev" ;;
        "") selected_tag="$default_tag" ;;
        *)
            echo "Invalid choice. Exiting script."
            exit 1
            ;;
    esac
    
    echo "Selected tag: $selected_tag"
    IMAGE_TAG="$selected_tag"
}

# Function to set API URL based on tag
set_api_url() {
    case "$IMAGE_TAG" in
        "local")
            API_URL="http://localhost:8080"
            ;;
        "dev")
            API_URL="https://api.cwp.tlmtech.dev"
            ;;
        *)
            echo "Error: Unknown image tag '$IMAGE_TAG'"
            exit 1
            ;;
    esac
    echo "Using API URL: $API_URL"
}

# Get the image tag from user
IMAGE_TAG="local"
prompt_for_image_tag

# Set the appropriate API URL
set_api_url

# Derive the full image reference
FULL_IMAGE_NAME="${DOCKER_REGISTRY}/${IMAGE_NAME}:${IMAGE_TAG}"

# Function to check if docker is available
check_docker() {
    if ! command -v docker &> /dev/null; then
        echo "Error: Docker is not installed or not in PATH"
        exit 1
    fi
}

# Function to build the image
build_image() {
    echo "Building image with API URL: $API_URL"
    # shellcheck disable=SC2155
    if docker build --build-arg NEXT_PUBLIC_API_URL="$API_URL" -t "${FULL_IMAGE_NAME}" .; then
        echo "✅ Docker build successful"
        return 0
    else
        echo "❌ Docker build failed"
        return 1
    fi
}

# Function to push the image
push_image() {
    echo "Pushing image to registry: ${FULL_IMAGE_NAME}"

    if docker push "${FULL_IMAGE_NAME}"; then
        echo "✅ Successfully pushed image to registry"
        return 0
    else
        echo "❌ Failed to push image to registry"
        return 1
    fi
}

# Main execution
main() {
    check_docker

    # Build the image
    build_image || exit 1

    # Ask for push confirmation
    read -rp "Do you want to push the image to the registry? (y/n): " response
    if [[ "${response}" =~ ^[Yy]$ ]]; then
        push_image || exit 1
    else
        echo "Skipping push to registry"
    fi
}

# Run main function
main
