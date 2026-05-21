FROM python:3.11-slim
WORKDIR /app
COPY . .
RUN pip install flask flasgger requests
EXPOSE 5000
CMD ["python", "ApiRest.py"]