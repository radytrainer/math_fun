// Generates recorded English voice clips and the voice manifest.
//
//   node scripts/generate-voice.mjs              -> synthesise English clips (Windows: SAPI + ffmpeg) and rebuild manifest
//   node scripts/generate-voice.mjs --manifest   -> only rebuild the manifest from files in public/sounds/voice/<lang>/
//
// To add real recordings (e.g. Khmer by a native speaker), save MP3 files named after the voice key
// (e.g. public/sounds/voice/km/howMany.mp3, km/n3.mp3, km/game-feedRabbit.mp3) and run with --manifest.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const voiceDir = path.join(root, "public/sounds/voice");
const manifestOnly = process.argv.includes("--manifest");

function flatten(obj, prefix = "") {
  return Object.entries(obj).flatMap(([k, v]) => (typeof v === "object" ? flatten(v, `${prefix}${k}-`) : [[`${prefix}${k}`, String(v)]]));
}

if (!manifestOnly) {
  const en = JSON.parse(readFileSync(path.join(root, "src/locales/en.json"), "utf8"));
  const items = flatten(en.voice).filter(([, text]) => text.trim().length > 0);
  const tmp = path.join(os.tmpdir(), `lma-voice-${Date.now()}`);
  mkdirSync(tmp, { recursive: true });
  const listFile = path.join(tmp, "list.json");
  writeFileSync(listFile, JSON.stringify(items.map(([id, text]) => ({ id, text, out: path.join(tmp, `${id}.wav`) }))));
  const ps = `
Add-Type -AssemblyName System.Speech
$s = New-Object System.Speech.Synthesis.SpeechSynthesizer
$v = $s.GetInstalledVoices() | Where-Object { $_.VoiceInfo.Name -like '*Zira*' } | Select-Object -First 1
if ($v) { $s.SelectVoice($v.VoiceInfo.Name) }
$items = Get-Content -Raw -Encoding UTF8 '${listFile.replace(/'/g, "''")}' | ConvertFrom-Json
foreach ($it in $items) {
  $s.SetOutputToWaveFile($it.out)
  $text = [System.Security.SecurityElement]::Escape($it.text)
  $s.SpeakSsml("<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><prosody rate='-12%' pitch='+12%'>$text</prosody></speak>")
}
$s.SetOutputToNull()
`;
  const psFile = path.join(tmp, "speak.ps1");
  writeFileSync(psFile, "\uFEFF" + ps, "utf8");
  console.log(`Synthesising ${items.length} English clips…`);
  execFileSync("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", psFile], { stdio: "inherit" });
  mkdirSync(path.join(voiceDir, "en"), { recursive: true });
  for (const [id] of items) {
    const wav = path.join(tmp, `${id}.wav`);
    if (!existsSync(wav)) continue;
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", wav, "-af", "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse", "-ac", "1", "-ar", "22050", "-b:a", "48k", path.join(voiceDir, "en", `${id}.mp3`)]);
  }
  rmSync(tmp, { recursive: true, force: true });
}

const manifest = {};
for (const lang of ["en", "km"]) {
  const dir = path.join(voiceDir, lang);
  mkdirSync(dir, { recursive: true });
  manifest[lang] = readdirSync(dir).filter((f) => f.endsWith(".mp3")).map((f) => f.slice(0, -4)).sort();
}
writeFileSync(path.join(root, "src/data/voice-manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`Manifest: en=${manifest.en.length} clips, km=${manifest.km.length} clips`);
