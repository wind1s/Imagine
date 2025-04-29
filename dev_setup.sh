#!/usr/bin/env bash

# Manual setup includes creating .env for API and Frontend from the .env.example provided.

# This script sets up the development environment for the project.
# Define absolute paths
FRONTEND_DIR="Frontend"
API_DIR="API"
VENV_DIR=".venv"

trap 'trap - ERR EXIT; kill -INT $$ ; return' ERR EXIT

# Deactivate the virtual environment if it is active
if [[ "$VIRTUAL_ENV" != "" ]]; then
    deactivate
fi


# Create a .env file in the root of the project from .env.example if it does not exist
if [ ! -f ".env" ]; then
    echo "Creating .env file in the root of the project from .env.example..."
    cp ".env.example" ".env"
fi

# Set up Python virtual environment if it does not exist
if [ ! -d "$VENV_DIR" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv "$VENV_DIR"
fi

# Activate the virtual environment
echo "Activating Python virtual environment..."
source "$VENV_DIR/bin/activate"

# Navigate to the Frontend directory and install node modules

echo "Installing node modules in Frontend..."
npm install --prefix "$FRONTEND_DIR"

# Navigate to the API directory and install dependencies
echo "Setting up API dependencies..."
pip install pre-commit ruff
pip install -r "$API_DIR/requirements.txt"

echo "Install pre-commit hooks..."
pre-commit install --install-hooks
