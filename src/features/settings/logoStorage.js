import { randomUUID } from "node:crypto";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { AppError } from "@/lib/error-handling";

// Like master item uploads, keep files on disk. An explicit read route serves new
// files after next build, including production servers with a fixed public manifest.
const directory = () => path.join(process.cwd(), "public", "company", "logos");
const validName = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.png$/;
export async function storeCompanyLogo(file) {
  if (!file || typeof file.arrayBuffer!=="function" || file.size<=0 || file.size>5*1024*1024 || !["image/png","image/jpeg","image/webp"].includes(file.type)) {
    throw new AppError("Choose a PNG, JPEG or WebP image under 5 MB",400);
  }
  let png;
  try {
    const input = Buffer.from(await file.arrayBuffer());
    const image = sharp(input,{limitInputPixels:16000000,failOn:"error"});
    const metadata = await image.metadata();
    if (!["png","jpeg","webp"].includes(metadata.format) || (metadata.pages||1)>1) throw new Error("Unsupported image");
    png = await image.rotate().resize({width:1200,height:1200,fit:"inside",withoutEnlargement:true}).png({compressionLevel:8}).toBuffer();
  } catch { throw new AppError("Invalid or unsupported logo image",400); }
  const name = `${randomUUID()}.png`;
  await mkdir(directory(),{recursive:true});
  await writeFile(path.join(directory(),name),png,{flag:"wx"});
  return `/api/company/logo/${name}`;
}
export async function readCompanyLogo(name) {
  if (typeof name!=="string" || !validName.test(name)) return null;
  try { return await readFile(path.join(directory(),name)); }
  catch (error) { if (error.code==="ENOENT") return null; throw error; }
}
