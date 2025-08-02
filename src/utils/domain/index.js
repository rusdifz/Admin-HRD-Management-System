export const getDomain = (req) => {
    const protocol = req.protocol; // Mendapatkan protocol (http atau https)
    let host = req.get('host'); // Mendapatkan host (domain + port jika ada)
  
    // Jika port 443 untuk HTTPS atau port 80 untuk HTTP, hapus portnya
    if (protocol === 'https' && host.endsWith(':443')) {
      host = host.replace(':443', '');
    }
    if (protocol === 'http' && host.endsWith(':80')) {
      host = host.replace(':80', '');
    }
  
    return `${protocol}://${host}`;
  };