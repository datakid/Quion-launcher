use resvg::usvg;
use std::fs;
use tiny_skia::{Pixmap, Transform};

fn save(name: &str, bytes: &[u8]) {
    let path = format!("icons/{name}");
    if fs::read(&path).ok().as_deref() != Some(bytes) {
        fs::write(path, bytes).expect("write launcher icon");
    }
}

fn main() {
    println!("cargo:rerun-if-changed=../web");
    println!("cargo:rerun-if-changed=icons");
    fs::create_dir_all("icons").unwrap();
    let tree = usvg::Tree::from_data(
        include_bytes!("../web/brand/quion-ink.svg"),
        &usvg::Options::default(),
    ).unwrap();
    let render = |size: u32| {
        let scale = size as f32 / tree.size().width();
        let mut image = Pixmap::new(size, size).unwrap();
        resvg::render(&tree, Transform::from_scale(scale, scale), &mut image.as_mut());
        image.encode_png().unwrap()
    };
    save("32x32.png", &render(32));
    save("128x128.png", &render(128));
    let png = render(256);
    save("128x128@2x.png", &png);
    save("icon.png", &png);

    // ICO: a 256px PNG at byte offset 6 + 16, 32 bits per pixel.
    let mut ico = vec![0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 32, 0];
    ico.extend_from_slice(&(png.len() as u32).to_le_bytes());
    ico.extend_from_slice(&22u32.to_le_bytes());
    ico.extend_from_slice(&png);
    save("icon.ico", &ico);

    // ICNS chunk lengths include each chunk's eight-byte header.
    let mut icns = b"icns\0\0\0\0".to_vec();
    for (kind, size) in [(b"ic07", 128), (b"ic08", 256), (b"ic09", 512), (b"ic10", 1024)] {
        let data = render(size);
        icns.extend_from_slice(kind);
        icns.extend_from_slice(&(data.len() as u32 + 8).to_be_bytes());
        icns.extend_from_slice(&data);
    }
    let length = icns.len() as u32;
    icns[4..8].copy_from_slice(&length.to_be_bytes());
    save("icon.icns", &icns);
    tauri_build::build();
}
