from pathlib import Path
import time
import torch
import torchvision

def check_gpu():
    print("PyTorch", torch.__version__, "torchvision", torchvision.__version__)
    if not torch.cuda.is_available():
        raise RuntimeError("CUDA unavailable")
    print(torch.cuda.get_device_name(), "CUDA", torch.version.cuda)
    torch.manual_seed(42)
    a, b = torch.randn(1024, 1024), torch.randn(1024, 1024)
    x, y = a.cuda(), b.cuda()
    torch.testing.assert_close((x @ y).cpu(), a @ b, atol=0.001, rtol=0.0001)
    print("CPU vs CUDA matrix check passed")
    x.requires_grad_()
    start = time.perf_counter()
    for _ in range(20):
        loss = (x @ y).square().mean()
        loss.backward()
        with torch.no_grad():
            x -= 0.01 * x.grad
            x.grad = None
    torch.cuda.synchronize()
    print("20 forward/backward steps (ms)", round(1000*(time.perf_counter()-start)))
    assert torch.isfinite(loss).item()
    print("GPU check passed")

def check_pose():
    import cv2
    import mediapipe as mp
    import numpy as np
    print("OpenCV", cv2.__version__, "MediaPipe", mp.__version__)
    model = Path("D:/Development/GymAI/pose_landmarker_lite.task")
    frame = cv2.cvtColor(np.zeros((480, 640, 3), np.uint8), cv2.COLOR_BGR2RGB)
    with mp.tasks.vision.PoseLandmarker.create_from_model_path(str(model)) as detector:
        result = detector.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=frame))
        assert not result.pose_landmarks
    print("Pose model blank-frame check passed")

if __name__ == "__main__":
    check_gpu()
    check_pose()
