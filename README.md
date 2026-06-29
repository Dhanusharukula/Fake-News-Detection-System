# 📰 Fake News Detector

An AI-powered browser extension that analyzes news articles in real time and predicts whether the content is likely to be **Real** or **Fake** using Machine Learning and Natural Language Processing (NLP).

---

## 🚀 Features

- 🔍 Real-time fake news detection
- 🤖 Machine Learning-based prediction
- 📊 NLP feature extraction
- 🌐 Browser extension support
- ⚡ Instant analysis of webpage content
- 🎯 User-friendly popup interface

---

## 🛠️ Tech Stack

### Frontend
- HTML
- CSS
- JavaScript

### Backend / Machine Learning
- Python
- Scikit-learn
- Pandas
- NumPy
- NLTK

### Browser Extension
- Chrome Extension (Manifest V3)

---

## 📂 Project Structure

```
Fake News/
│── assets/
│── background/
│── content/
│── popup/
│── options/
│── ml_model/
│   ├── model.py
│   ├── fake_news_model.pkl
│   ├── train_simple_model.py
│── manifest.json
│── browser_test.html
│── test_model.py
```

---

## ⚙️ Installation

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/fake-news-detector.git
```

### 2. Open the Project

```bash
cd Fake-News
```

### 3. Install Python Dependencies

```bash
pip install pandas numpy scikit-learn nltk joblib
```

### 4. Download NLTK Data

```bash
python download_nltk_data.py
```

### 5. Load the Extension

1. Open Chrome
2. Go to **chrome://extensions/**
3. Enable **Developer Mode**
4. Click **Load unpacked**
5. Select the project folder

---

## ▶️ Usage

1. Open any news website.
2. Click the **Fake News Detector** extension.
3. The extension analyzes the page content.
4. View the prediction indicating whether the article is likely **Real** or **Fake**.

---

## 🧠 Machine Learning

The model uses:

- TF-IDF Vectorization
- Random Forest Classifier
- Sentiment Analysis
- Linguistic Feature Extraction
- Text Statistics

---

## 📈 Project Highlights

- Detects fake news using NLP techniques
- Uses TF-IDF for text vectorization
- Employs Random Forest for classification
- Real-time browser integration
- Simple and intuitive user interface

---

## 📸 Screenshots

Add screenshots of:

- Extension Popup
- Prediction Result
- Browser Extension
- Model Performance Graphs

---

## 🔮 Future Enhancements

- Deep Learning Models (LSTM/BERT)
- News Source Credibility Analysis
- Multi-language Support
- Confidence Score Visualization
- API Integration for Fact Checking

---

## 👨‍💻 Author

**Dhanush Arukula**

GitHub: https://github.com/Dhanusharukula

---

## 📄 License

This project is developed for educational and research purposes.
