import tkinter as tk
from tkinter import filedialog
from PIL import Image
import torch
import torch.nn.functional as F
from torchvision import transforms
from backend.models.efficientnet_model import get_efficientnet_b0
import json
import os

# -------------------------
# Load Model
# -------------------------

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

model = get_efficientnet_b0(num_classes=52)
model.load_state_dict(torch.load("backend/efficientnet_b0.pth", map_location=device))
model.to(device)
model.eval()

print("✅ Model Loaded")

# -------------------------
# Load Class Mapping
# -------------------------

# TEMPORARY: recreate mapping from ImageFolder alphabetical order
# Adjust if needed

train_dir = "backend/dataset/processed/train"
class_names = sorted(os.listdir(train_dir))
class_mapping = {i: class_names[i] for i in range(len(class_names))}

print("Classes:", class_mapping)


# -------------------------
# Transform (MUST match training)
# -------------------------

transform = transforms.Compose([
    transforms.Resize((64, 64)),
    transforms.Grayscale(num_output_channels=3),
    transforms.ToTensor()
])


# -------------------------
# Prediction Function
# -------------------------
def predict_image(path):
    img = Image.open(path).convert("L")
    img = transform(img).unsqueeze(0).to(device)

    with torch.no_grad():
        output = model(img)
        probs = F.softmax(output, dim=1)
        confidence, predicted = torch.max(probs, 1)

    idx = predicted.item()
    conf = confidence.item() * 100

    print(f"Predicted: {class_mapping[idx]}")
    print(f"Confidence: {conf:.2f}%")

# -------------------------
# Tkinter UI
# -------------------------

def upload_image():
    file_path = filedialog.askopenfilename()
    if file_path:
        predict_image(file_path)


root = tk.Tk()
root.title("CNN Letter Tester")

btn = tk.Button(root, text="Upload 28x28 Image", command=upload_image)
btn.pack(padx=20, pady=20)

root.mainloop()