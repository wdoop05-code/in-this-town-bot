import cv2, glob, sys, numpy as np
fs = sorted(glob.glob(sys.argv[1] + '/f*.jpg')); cols = int(sys.argv[3]) if len(sys.argv) > 3 else 5
ims = [cv2.resize(cv2.imread(f), (270, 480)) for f in fs]
for i, im in enumerate(ims): cv2.putText(im, str(i), (8, 30), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 0, 255), 2)
while len(ims) % cols: ims.append(np.zeros_like(ims[0]))
rows = [np.hstack(ims[i:i + cols]) for i in range(0, len(ims), cols)]
cv2.imwrite(sys.argv[2], np.vstack(rows))
