# Use official Python image
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Copy requirements and install
COPY requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r /app/requirements.txt

# Download NLTK data
RUN python3 -c "import nltk; nltk.download('stopwords'); nltk.download('wordnet'); nltk.download('vader_lexicon')"

# Copy app code
COPY . /app

# Create models directory and emotion lexicon
RUN python3 train_model.py

# Expose port
EXPOSE 5001

# Set environment variable for port
ENV PORT=5001

# Default command
CMD ["python3", "app.py"]
