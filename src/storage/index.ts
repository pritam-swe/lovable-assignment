import type { Project } from "../types";
import { readdir, unlink } from "fs/promises";
import path from "path";

const DATA_DIR = path.join(import.meta.dir, "../../data");

// TODO: Return crypto.randomUUID()
export function generateId(): string {
  const id = crypto.randomUUID();
  return id;
}


// TODO: Write project as JSON to /data/<project.id>.json using Bun.write()
export async function saveProject(project: Project): Promise<void> {
  const id = project.id
  const res = await Bun.write(path.join(DATA_DIR, `${id}.json`),JSON.stringify(project, null, 2))
}



// TODO: Read /data/<id>.json using Bun.file(), return null if not found
export async function loadProject(id: string): Promise<Project | null> {

  const file = Bun.file(path.join(DATA_DIR, `${id}.json`));
  const exists = await file.exists();

  const project = exists ? await (file.json()) : null;
  return project;
}

// TODO: Read all .json files from /data/, parse each, return as array
export async function listProjects(): Promise<Project[]> {
  const files = await readdir(DATA_DIR);
  const jsonFiles = files.filter(f => f.endsWith('.json'));
  const projects = await Promise.all(
    jsonFiles.map(async (f) => {
      let p = path.join(DATA_DIR, f);
      return await Bun.file(p).json() as Project;
    }),
  );
  return projects;
}

// TODO: Delete /data/<id>.json using unlink(). Don't throw if missing.
export async function deleteProject(id: string): Promise<void> {
  const file = path.join(DATA_DIR, `${id}.json`)
  try {
      await unlink(file);

  } catch (error) {
    if (error && typeof error === "object" && "code" in error){
      if (error.code === "ENOENT") {
        console.log("File doesn't exits");
      }
      else {
        console.log("Other error", error.code);
        throw error;
      }
    } else {
      throw error
    }
  }
}
