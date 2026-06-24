cài môi trường: pip install -r backend\requirements.txt

Build chroma db: python build_chromadb.py --csv_path=./dataset/cellphones.csv

chạy backend: 
tại terminal backend : python serve.py

chạy frontend: 
tại terminal frontend: python -m http.server 5500

Mở trình duyệt: http://127.0.0.1:5500 hoặc http://localhost:5500