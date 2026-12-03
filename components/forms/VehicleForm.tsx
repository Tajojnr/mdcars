"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { categories } from "@/config/categories";

type Media = { id: string; url: string; name: string };

const field =
  "w-full border border-steel bg-graphite px-3 py-3 text-sm text-porcelain outline-none placeholder:text-silver/60 focus:border-red [color-scheme:dark]";
const label = "mb-1 block text-[11px] tracking-[0.2em] text-silver";

const toMedia = (files: FileList | File[], prefix: string): Media[] =>
  Array.from(files)
    .filter((f) => f.type.startsWith(prefix))
    .map((f) => ({ id: crypto.randomUUID(), url: URL.createObjectURL(f), name: f.name }));

export default function VehicleForm() {
  const [photos, setPhotos] = useState<Media[]>([]);
  const [videos, setVideos] = useState<Media[]>([]);
  const [drag, setDrag] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const all = useRef<Media[]>([]);
  all.current = [...photos, ...videos];

  useEffect(() => () => all.current.forEach((m) => URL.revokeObjectURL(m.url)), []);

  const move = (i: number, d: number) =>
    setPhotos((p) => {
      const j = i + d;
      if (j < 0 || j >= p.length) return p;
      const n = [...p];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  const makeCover = (i: number) =>
    setPhotos((p) => [p[i], ...p.filter((_, k) => k !== i)]);
  const removePhoto = (id: string) =>
    setPhotos((p) => { const m = p.find((x) => x.id === id); if (m) URL.revokeObjectURL(m.url); return p.filter((x) => x.id !== id); });
  const removeVideo = (id: string) =>
    setVideos((p) => { const m = p.find((x) => x.id === id); if (m) URL.revokeObjectURL(m.url); return p.filter((x) => x.id !== id); });

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setSaved(`${fd.get("year")} ${fd.get("make")} ${fd.get("model")}`);
    window.scrollTo?.(0, 0);
  };

  if (saved) {
    return (
      <div className="mx-auto max-w-xl border border-steel bg-graphite p-10 text-center">
        <p className="text-xs tracking-[0.35em] text-red">DEMO</p>
        <h2 className="mt-2 font-display text-5xl tracking-wide">{saved.toUpperCase()}</h2>
        <p className="mt-4 text-sm leading-relaxed text-silver">
          In the live system, saving here creates the listing in the database, uploads and optimizes the {photos.length} photo(s)
          and {videos.length} video(s), and publishes the car to the website straight away.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <button
            onClick={() => { setSaved(null); setPhotos([]); setVideos([]); }}
            className="bg-red px-8 py-3 text-sm font-semibold tracking-widest text-white"
          >
            ADD ANOTHER
          </button>
          <Link href="/admin/inventory" className="border border-silver/60 px-8 py-3 text-sm font-semibold tracking-widest">
            BACK TO INVENTORY
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-10">
      <section className="border border-steel bg-graphite p-6">
        <h2 className="mb-6 font-display text-3xl tracking-wide">BASIC INFORMATION</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div><label className={label}>MAKE</label><input name="make" required placeholder="Toyota" className={field} /></div>
          <div><label className={label}>MODEL</label><input name="model" required placeholder="Land Cruiser" className={field} /></div>
          <div><label className={label}>YEAR</label><input name="year" type="number" required min="1990" max="2027" placeholder="2022" className={field} /></div>
          <div>
            <label className={label}>CATEGORY</label>
            <select name="category" required className={field} defaultValue="">
              <option value="" disabled>Select category</option>
              {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </div>
          <div><label className={label}>PRICE (₦)</label><input name="price" type="number" required min="0" placeholder="45000000" className={field} /></div>
          <div>
            <label className={label}>CONDITION</label>
            <select name="condition" className={field} defaultValue="foreign_used">
              <option value="brand_new">Brand New</option>
              <option value="foreign_used">Foreign Used</option>
              <option value="nigerian_used">Nigerian Used</option>
            </select>
          </div>
          <div><label className={label}>MILEAGE (KM)</label><input name="mileage" type="number" min="0" placeholder="35000" className={field} /></div>
          <div>
            <label className={label}>AVAILABILITY</label>
            <select name="availability" className={field} defaultValue="available">
              <option value="available">Available</option>
              <option value="reserved">Reserved</option>
              <option value="sold">Sold</option>
            </select>
          </div>
        </div>
      </section>

      <section className="border border-steel bg-graphite p-6">
        <h2 className="mb-6 font-display text-3xl tracking-wide">SPECIFICATIONS</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className={label}>TRANSMISSION</label>
            <select name="transmission" className={field}><option>Automatic</option><option>Manual</option></select>
          </div>
          <div>
            <label className={label}>FUEL TYPE</label>
            <select name="fuel" className={field}><option>Petrol</option><option>Diesel</option><option>Hybrid</option><option>Electric</option></select>
          </div>
          <div>
            <label className={label}>DRIVETRAIN</label>
            <select name="drivetrain" className={field}><option>FWD</option><option>RWD</option><option>AWD</option><option>4WD</option></select>
          </div>
          <div><label className={label}>ENGINE</label><input name="engine" placeholder="3.5L V6" className={field} /></div>
          <div><label className={label}>BODY COLOUR</label><input name="bodyColour" placeholder="Pearl White" className={field} /></div>
          <div><label className={label}>INTERIOR COLOUR</label><input name="interiorColour" placeholder="Beige" className={field} /></div>
          <div><label className={label}>CITY</label><input name="city" placeholder="Lagos" className={field} /></div>
          <div><label className={label}>STATE</label><input name="state" placeholder="Lagos" className={field} /></div>
        </div>
        <div className="mt-4">
          <label className={label}>DESCRIPTION</label>
          <textarea name="description" rows={5} placeholder="Describe the condition, features and history..." className={field} />
        </div>
      </section>

      <section className="border border-steel bg-graphite p-6">
        <h2 className="mb-2 font-display text-3xl tracking-wide">PHOTOS</h2>
        <p className="mb-5 text-xs text-silver">The first photo is the cover image. Reorder with the arrows or tap "Cover".</p>

        <label
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); setPhotos((p) => [...p, ...toMedia(e.dataTransfer.files, "image/")]); }}
          className={`flex cursor-pointer flex-col items-center justify-center border-2 border-dashed px-6 py-12 text-center transition-colors ${drag ? "border-red bg-red/10" : "border-steel hover:border-silver"}`}
        >
          <span className="font-display text-3xl tracking-wide">DROP PHOTOS HERE</span>
          <span className="mt-1 text-xs text-silver">or click to browse (JPG, PNG, WebP)</span>
          <input
            type="file" accept="image/*" multiple className="hidden"
            onChange={(e) => { if (e.target.files) setPhotos((p) => [...p, ...toMedia(e.target.files!, "image/")]); e.target.value = ""; }}
          />
        </label>

        {photos.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {photos.map((p, i) => (
              <div key={p.id} className="border border-steel bg-obsidian">
                <div className="relative aspect-[4/3]">
                  <img src={p.url} alt={p.name} className="h-full w-full object-cover" />
                  {i === 0 && <span className="absolute left-2 top-2 bg-red px-2 py-1 text-[10px] tracking-widest">COVER</span>}
                </div>
                <div className="flex items-center justify-between px-2 py-2 text-xs">
                  <div className="flex gap-1">
                    <button type="button" onClick={() => move(i, -1)} aria-label="Move left" className="px-2 hover:text-red">‹</button>
                    <button type="button" onClick={() => move(i, 1)} aria-label="Move right" className="px-2 hover:text-red">›</button>
                  </div>
                  {i !== 0 && <button type="button" onClick={() => makeCover(i)} className="tracking-widest text-silver hover:text-porcelain">COVER</button>}
                  <button type="button" onClick={() => removePhoto(p.id)} className="tracking-widest text-silver hover:text-red">✕</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="border border-steel bg-graphite p-6">
        <h2 className="mb-5 font-display text-3xl tracking-wide">VIDEOS</h2>
        <label className="flex cursor-pointer flex-col items-center justify-center border-2 border-dashed border-steel px-6 py-10 text-center hover:border-silver">
          <span className="font-display text-3xl tracking-wide">UPLOAD VIDEO</span>
          <span className="mt-1 text-xs text-silver">Walk-around or engine start clips (MP4)</span>
          <input
            type="file" accept="video/*" multiple className="hidden"
            onChange={(e) => { if (e.target.files) setVideos((p) => [...p, ...toMedia(e.target.files!, "video/")]); e.target.value = ""; }}
          />
        </label>
        {videos.length > 0 && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {videos.map((v) => (
              <div key={v.id} className="border border-steel bg-obsidian">
                <video src={v.url} controls className="aspect-video w-full" />
                <div className="flex items-center justify-between px-3 py-2 text-xs text-silver">
                  <span className="truncate">{v.name}</span>
                  <button type="button" onClick={() => removeVideo(v.id)} className="ml-3 tracking-widest hover:text-red">REMOVE</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="border border-steel bg-graphite p-6">
        <h2 className="mb-5 font-display text-3xl tracking-wide">PUBLISHING</h2>
        <div className="flex flex-wrap gap-8 text-sm">
          <label className="flex items-center gap-3"><input type="checkbox" name="published" defaultChecked className="h-4 w-4 accent-red" /> Publish on website</label>
          <label className="flex items-center gap-3"><input type="checkbox" name="featured" className="h-4 w-4 accent-red" /> Feature on homepage</label>
        </div>
      </section>

      <div className="flex gap-3">
        <button type="submit" className="bg-red px-10 py-4 text-sm font-semibold tracking-widest text-white hover:bg-red/85">SAVE VEHICLE</button>
        <Link href="/admin/inventory" className="border border-silver/60 px-10 py-4 text-sm font-semibold tracking-widest hover:border-porcelain">CANCEL</Link>
      </div>
    </form>
  );
}
