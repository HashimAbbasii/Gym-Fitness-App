"""Fetch only MM-Fit labelled poses, without unrelated wearable streams."""
from pathlib import Path
import concurrent.futures as cf,zipfile,zlib,struct,subprocess,re,time
root=Path('D:/AI_Datasets/MMFit')
url='https://s3.eu-west-2.amazonaws.com/vradu.uk/mm-fit.zip'
size=1742309258
root.mkdir(exist_ok=True,parents=True)
def get(start,end):
    b=subprocess.check_output(['curl.exe','-fsSL','--retry','4','--retry-all-errors','--max-time','100','-H','If-Match: "c72b4cb675f8947c448aa57622f86af3-102"','-r',f'{start}-{end}',url])
    if len(b)!=end-start+1:raise ValueError(len(b))
    return b

def fetch(r):
    dest=root/Path(r.filename).name
    if dest.exists() and zlib.crc32(dest.read_bytes())==r.CRC:return
    start=r.header_offset+size-100000
    tmp=dest.with_suffix('.part')
    n=tmp.stat().st_size if tmp.exists() else 0
    while n<r.compress_size+512:
        data=get(start+n,min(size-1,start+min(n+4194304,r.compress_size+512)-1))
        with tmp.open('ab') as f:f.write(data)
        n+=len(data)
    data=tmp.read_bytes()
    offset=30+sum(struct.unpack_from('<HH',data,26))
    assert data[:4]==b'PK\x03\x04'
    raw=data[offset:offset+r.compress_size]
    if r.compress_type==8:raw=zlib.decompress(raw,-15)
    if len(raw)!=r.file_size or zlib.crc32(raw)!=r.CRC:raise ValueError(dest)
    dest.write_bytes(raw)
    tmp.unlink()
    print(dest.name,len(raw),flush=True)

if __name__=='__main__':
    tail=root/'end'
    tail.write_bytes(get(size-100000,size-1))
    entries=[r for r in zipfile.ZipFile(tail).infolist() if re.fullmatch(r'mm-fit/w\d+/w\d+_(labels.csv|pose_[23]d.npy)',r.filename)]
    print(len(entries),flush=True)
    with cf.ThreadPoolExecutor(6) as pool:
        list(pool.map(fetch,sorted(entries,key=lambda r:('2d' in r.filename,r.filename))))
