#!/bin/bash

echo "🚀 Starting Synapse Setup..."

# 1. Backend Setup
echo "📦 Setting up Python Virtual Environment..."
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
playwright install

# 2. Frontend Setup
echo "📦 Installing Frontend Dependencies..."
cd frontend
npm install
cd ..

echo "✅ Setup Complete! Run ./run.sh to start Synapse."
