"""Download required NLTK data packages."""
import nltk
import os

def download_nltk_data():
    """Download all required NLTK data packages."""
    packages = [
        'punkt',
        'punkt_tab',
        'stopwords',
        'wordnet',
        'omw-1.4',
    ]
    
    print("Downloading NLTK data packages...")
    for package in packages:
        try:
            nltk.download(package, quiet=True)
            print(f"  [OK] {package}")
        except Exception as e:
            print(f"  [FAIL] {package}: {e}")
    
    print("\nNLTK data download complete!")

if __name__ == '__main__':
    download_nltk_data()
