/**
 * Generates a realistic mock website screenshot for immediate testing and demonstration
 */
export function generateSampleWebsiteScreenshot(type: 'saas' | 'portfolio' | 'ecommerce'): Promise<File> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1440;
    canvas.height = 2500; // Typical full-page website screenshot height
    const ctx = canvas.getContext('2d')!;

    // Background
    ctx.fillStyle = type === 'saas' ? '#090d16' : type === 'portfolio' ? '#0f172a' : '#fafafa';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Browser Header / Nav bar
    ctx.fillStyle = type === 'saas' ? '#111827' : type === 'portfolio' ? '#1e293b' : '#ffffff';
    ctx.fillRect(0, 0, canvas.width, 80);

    // Browser window dots
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(36, 40, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.arc(58, 40, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(80, 40, 7, 0, Math.PI * 2);
    ctx.fill();

    // Nav Logo & Links
    ctx.fillStyle = type === 'ecommerce' ? '#111827' : '#ffffff';
    ctx.font = 'bold 22px system-ui, sans-serif';
    const logoName = type === 'saas' ? 'NexusCloud.io' : type === 'portfolio' ? 'Elena Vance • Design' : 'Nordic Living Co.';
    ctx.fillText(logoName, 120, 48);

    ctx.fillStyle = type === 'ecommerce' ? '#6b7280' : '#94a3b8';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Features', 850, 47);
    ctx.fillText('Integrations', 960, 47);
    ctx.fillText('Pricing', 1100, 47);
    ctx.fillText('Changelog', 1200, 47);

    // Nav CTA
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(1310, 24, 100, 36, 8) : ctx.rect(1310, 24, 100, 36);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText('Get Started', 1324, 47);

    // Hero Section
    // Badge pill
    ctx.fillStyle = type === 'saas' ? '#1e293b' : type === 'portfolio' ? '#334155' : '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(570, 160, 300, 34, 17) : ctx.rect(570, 160, 300, 34);
    ctx.fill();
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('✨ NEW: REAL-TIME CLIENT PROCESSING', 588, 182);

    // Headline
    ctx.fillStyle = type === 'ecommerce' ? '#0f172a' : '#f8fafc';
    ctx.font = 'bold 54px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const headline = type === 'saas' 
      ? 'Next-Generation Cloud Architecture'
      : type === 'portfolio'
      ? 'Crafting Digital Experiences & Interfaces'
      : 'Minimalist Architecture for Modern Living';
    ctx.fillText(headline, 720, 260);

    // Subtitle
    ctx.fillStyle = type === 'ecommerce' ? '#64748b' : '#94a3b8';
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText('Build, test, and ship resilient distributed cloud workloads at enterprise scale.', 720, 320);

    // Hero Action Buttons
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(580, 370, 160, 48, 10) : ctx.rect(580, 370, 160, 48);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('Start Free Trial', 660, 400);

    ctx.fillStyle = type === 'ecommerce' ? '#e2e8f0' : '#1e293b';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(760, 370, 140, 48, 10) : ctx.rect(760, 370, 140, 48);
    ctx.fill();
    ctx.fillStyle = type === 'ecommerce' ? '#1e293b' : '#ffffff';
    ctx.fillText('Documentation', 830, 400);

    // Interactive App Dashboard Preview in Hero
    ctx.fillStyle = type === 'saas' ? '#131b2e' : type === 'portfolio' ? '#1e293b' : '#ffffff';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(140, 470, 1160, 680, 16) : ctx.rect(140, 470, 1160, 680);
    ctx.fill();

    // Inner graph mockup
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(200, 850);
    ctx.bezierCurveTo(400, 650, 600, 950, 800, 700);
    ctx.bezierCurveTo(950, 550, 1100, 680, 1220, 580);
    ctx.stroke();

    // Feature Cards Section (Lower down screenshot)
    for (let i = 0; i < 3; i++) {
      const cardX = 140 + i * 400;
      ctx.fillStyle = type === 'saas' ? '#111827' : type === 'portfolio' ? '#1e293b' : '#ffffff';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(cardX, 1220, 360, 280, 12) : ctx.rect(cardX, 1220, 360, 280);
      ctx.fill();

      // Card header
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(cardX + 45, 1265, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = type === 'ecommerce' ? '#111827' : '#ffffff';
      ctx.textAlign = 'left';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText(`Feature 0${i + 1}`, cardX + 30, 1330);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '15px system-ui, sans-serif';
      ctx.fillText('Optimized high throughput with zero latency', cardX + 30, 1370);
      ctx.fillText('and automated compliance checking.', cardX + 30, 1395);
    }

    // Convert to File
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File(
        [blob],
        `${type === 'saas' ? 'nexus-cloud-homepage' : type === 'portfolio' ? 'elena-vance-portfolio' : 'nordic-living-store'}-screenshot.png`,
        { type: 'image/png' }
      );
      resolve(file);
    }, 'image/png');
  });
}
