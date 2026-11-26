
FROM public.ecr.aws/lambda/python:3.12

# Install system library required by TensorFlow
RUN dnf install -y libgomp && dnf clean all

# Lambda application directory
WORKDIR ${LAMBDA_TASK_ROOT}

# Copy and install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application files
COPY main.py .
COPY services/ ./services/
COPY model/ ./model/

# Lambda handler
CMD ["main.handler"]
