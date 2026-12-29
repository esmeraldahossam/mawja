"""Local-only MediaPipe to OSC adapter. Without --camera, send a simulated gesture."""
import argparse
import math
import pathlib
import socket
import struct
import time

ADDRESS = '/mawja/pressure'


def padded(value):
    data = value.encode('ascii') + b'\x00'
    return data + bytes((-len(data)) % 4)


def packet(value):
    if not math.isfinite(value):
        raise ValueError("Non-finite pressure")
    return padded(ADDRESS) + padded(',f') + struct.pack('>f', min(1., max(0., value)))


def pinch(points, aspect=1.):
    """Return pressure. A closed pinch reads one, a relaxed hand reads zero."""
    if not points:
        return 0.

    def distance(a,b):
        return math.hypot((points[a].x-points[b].x)*aspect, points[a].y-points[b].y)

    palm = distance(5,17)
    if palm < .025:
        return 0.
    gap = distance(4,8) / palm
    return min(1.,max(0.,(1.-gap)/.8))


def simulate():
    origin = time.monotonic()
    while True:
        yield .5 - .5*math.cos(math.pi*(time.monotonic()-origin))
        time.sleep(1/30)


def camera(model, device):
    if not model.is_file():
        raise SystemExit('Point --model at a local hand_landmarker.task file.')
    try:
        import cv2
        import mediapipe as mp
    except ImportError as error:
        raise SystemExit('Install the optional camera dependencies in bridge/requirements.txt.') from error
    vision = mp.tasks.vision
    opts = vision.HandLandmarkerOptions(
        base_options=mp.tasks.BaseOptions(model_asset_path=str(model)),
        running_mode=vision.RunningMode.VIDEO, num_hands=1)
    with vision.HandLandmarker.create_from_options(opts) as detector:
        capture = cv2.VideoCapture(device)
        try:
            if not capture.isOpened():
                raise SystemExit('Camera unavailable. Check the index and camera permission.')
            last = -1
            while True:
                ok, frame = capture.read()
                if not ok:
                    raise SystemExit('Camera feed stopped.')
                rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                item = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
                last = max(last+1, int(time.monotonic()*1000))
                result = detector.detect_for_video(item, last)
                yield pinch(result.hand_landmarks[0],frame.shape[1]/frame.shape[0]) if result.hand_landmarks else 0.
        finally:
            capture.release()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--dry-run', action='store_true', help='Print encoded levels without a network connection')
    parser.add_argument('--port', type=int, default=9010)
    parser.add_argument('--seconds', type=float, default=0., help='0 runs until Ctrl+C')
    parser.add_argument('--camera', action='store_true')
    parser.add_argument('--device', type=int, default=0)
    parser.add_argument('--model', type=pathlib.Path, default=pathlib.Path('hand_landmarker.task'))
    args = parser.parse_args()
    if not 1 <= args.port <= 65535 or args.seconds < 0:
        parser.error('Check UDP port or duration.')
    target = ('127.0.0.1', args.port)
    stream = camera(args.model,args.device) if args.camera else simulate()
    print(('Camera' if args.camera else 'Simulator'), '→',target,ADDRESS,'· Ctrl+C to stop')
    sock = None if args.dry_run else socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    def emit(value):
        payload = packet(value)
        if sock is None:
            print(f'{struct.unpack(">f",payload[-4:])[0]:.3f}')
        else:
            sock.sendto(payload,target)
    try:
        start = previous = time.monotonic()
        value = 0.
        try:
            for raw in stream:
                now = time.monotonic()
                if args.seconds and now-start>=args.seconds:
                    break
                value += (raw-value)*(1.-math.exp(-(now-previous)/.065))
                previous = now
                emit(value)
        except KeyboardInterrupt:
            pass
        finally:
            stream.close()
            try:
                emit(0.)
            except OSError:
                pass
    except OSError as exc:
        raise SystemExit(f'OSC unavailable ({exc}). Try --dry-run to inspect levels offline.')
    finally:
        if sock is not None:
            sock.close()


if __name__ == '__main__':
    main()
