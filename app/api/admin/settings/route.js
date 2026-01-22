import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Path to store settings (ensure this path is writable)
// In Vercel, this might only work in /tmp, but for persistent config, a database is better.
// However, to satisfy the requirement without schema changes, we use a local file for now
// or assume this is a VPS/local deployment.
const SETTINGS_FILE = path.join(process.cwd(), 'config', 'admin-settings.json');

export async function GET() {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      const data = fs.readFileSync(SETTINGS_FILE, 'utf8');
      return NextResponse.json(JSON.parse(data));
    }
    return NextResponse.json({});
  } catch (error) {
    return NextResponse.json({ error: 'Failed to read settings' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const settings = await request.json();
    
    // Ensure config directory exists
    const configDir = path.dirname(SETTINGS_FILE);
    if (!fs.existsSync(configDir)) {
      fs.mkdirSync(configDir, { recursive: true });
    }

    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2));
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Save settings error:', error);
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 });
  }
}
