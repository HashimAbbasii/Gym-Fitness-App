import hashlib
expected={'annotation/pose_train.csv': '3176db193692b4f73bb7a12e70e5eb8552db2bf400a201ebdaf1767dc35739f5', 'annotation/test.csv': 'a252c2f107d7915a27b2fd8ada865606d7e194d3259dd35d25e94a74c3c4b68a', 'annotation/valid.csv': '9aa96cb8e8e67405d4a1af6066e4bb16c915c4476ae12ca76d03f4f2e5953b56', 'annotation/video_train.csv': '3cd3e904e9197e2f342a98d102f27f376cdef5acdba42ac49584af129bb1513b', 'annotation_pose/train.csv': '46b28ac1df3658c58740ce2d649be29759cc07a598e1486190906ce9bbc69f41', 'annotation_pose/train_angle.csv': 'e7dc0f5b84f419a204866e1cf82a206e6cc4acc9c08b0a3cf5b2d277d8773976'}
import concurrent.futures as cf,subprocess
from pathlib import Path
def get(f):
 p=Path('D:/AI_Datasets/Tempo07')/f
 p.parent.mkdir(parents=True,exist_ok=True)
 if p.exists() and hashlib.sha256(p.read_bytes()).hexdigest()==expected[f]:return
 tmp=p.with_suffix('.tmp')
 subprocess.run(['curl.exe','-fsSL','--retry','3','https://raw.githubusercontent.com/DanielC-MST/RepCount-Using-Skeleton-Information/HEAD/RepCount_pose/'+f,'-o',str(tmp)],check=True)
 if hashlib.sha256(tmp.read_bytes()).hexdigest()!=expected[f]:raise ValueError(f)
 tmp.replace(p)
 print(f,flush=True)
with cf.ThreadPoolExecutor(5) as pool:list(pool.map(get,['annotation_pose/train.csv','annotation_pose/train_angle.csv','annotation/pose_train.csv','annotation/video_train.csv','annotation/test.csv','annotation/valid.csv']))
