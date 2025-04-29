FROM python:3.13-slim

# Set the working directory in the container
WORKDIR /srv/api

# Set environment variables relevant for running Python in a container
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Copy the requirements file into container
COPY requirements.txt ./

# Install build tools and project dependencies, remove tools and cache after.
RUN apt update && apt upgrade -y && \
    apt install --no-install-recommends gcc musl-dev -y && \
    pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt && \
    apt clean autoclean && \
    apt autoremove --purge apt pip gcc musl-dev -y --allow-remove-essential && \
    rm -rf ./requirements*.txt /var/lib/apt /var/lib/dpkg /var/lib/cache /var/lib/log /var/lib/lists

# Copy over rest of the project after installing deps to optimize rebuilds
COPY ./src ./
COPY ./docker-entrypoint.sh /

ENTRYPOINT [ "sh", "/docker-entrypoint.sh"]