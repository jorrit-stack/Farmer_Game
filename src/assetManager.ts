export class AssetManager {
  private images: Map<string, HTMLImageElement> = new Map();
  private loadedCount = 0;
  private totalCount = 0;
  private onLoadComplete?: () => void;

  constructor() { }

  loadImage(key: string, src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this.images.set(key, img);
        this.loadedCount++;
        resolve(img);
      };
      img.onerror = () => {
        console.warn(`Failed to load image: ${src}, using existing fallback`);
        this.loadedCount++;
        // Don't replace the fallback, just resolve
        const existingFallback = this.images.get(key);
        if (existingFallback) {
          resolve(existingFallback);
        } else {
          reject(new Error(`No fallback available for ${key}`));
        }
      };
      img.src = src;
    });
  }

  async loadAllAssets(): Promise<void> {
    // First create all fallback sprites immediately
    this.createFallbackSprites();

    const assets = [
      // Original assets
      { key: 'farmer', src: 'Farmer.png' },
      { key: 'farmerEquipped', src: 'Farmer_with_apron_and_StrawHat.png' },
      { key: 'apron', src: 'apron.png' },
      { key: 'hat', src: 'straw_hat.png' },
      { key: 'umbrella', src: 'umbrella.png' },
      { key: 'boots', src: 'brown_boots.png' },
      { key: 'gloves', src: 'gloves.png' },
      { key: 'house', src: 'house_bg.png' },
      { key: 'yard', src: 'yard_bg.png' },
      
      // New custom assets - Barns and Tractor
      { key: 'barn1', src: 'barn1.png' },
      { key: 'barn2', src: 'barn2.png' },
      { key: 'tractor', src: 'tractor.png' },
      
      // Potato varieties (cleaned up - removed duplicates)
      { key: 'goodPotato', src: 'potato_good.png' },
      { key: 'rottenPotato', src: 'potato_rotten.png' },
      { key: 'potatoRed', src: 'potato_red.png' },
      { key: 'potatoYellow', src: 'potato_yellow.png' },
      { key: 'potatoPurple', src: 'potato_purple.png' },
      { key: 'potatoSweet', src: 'potato_sweet.png' },
      
      // Snail varieties
      { key: 'snail', src: 'snail.png' },
      { key: 'snailGarden', src: 'snail_garden.png' },
      { key: 'snailSlug', src: 'snail_slug.png' },
      { key: 'snailFast', src: 'snail_fast.png' }
    ];

    this.totalCount = assets.length;

    // Try to load real assets, but don't wait for failures
    const promises = assets.map(async (asset) => {
      try {
        await this.loadImage(asset.key, asset.src);
      } catch (error) {
        console.warn(`Failed to load ${asset.src}, using fallback`);
        this.loadedCount++; // Still count as loaded since we have fallback
      }
    });

    await Promise.allSettled(promises);
  }

  getImage(key: string): HTMLImageElement | null {
    return this.images.get(key) || null;
  }

  isLoaded(): boolean {
    return this.loadedCount === this.totalCount;
  }

  getLoadProgress(): number {
    return this.totalCount > 0 ? this.loadedCount / this.totalCount : 0;
  }

  // Create modern, polished sprites for all game objects
  createFallbackSprites(): void {
    this.createFarmerSprite();
    this.createEquippedFarmerSprite();
    this.createApronSprite();
    this.createHatSprite();
    this.createUmbrellaSprite();
    this.createBootsSprite();
    this.createGlovesSprite();
    this.createGoodPotatoSprite();
    this.createRottenPotatoSprite();
    this.createSnailSprite();
    this.createHouseBackground();
    this.createYardBackground();
    this.createBarnSprites();
    this.createTractorSprite();
    this.createPotatoVarieties();
    this.createSnailVarieties();
  }

  private createFarmerSprite(): void {
    const canvas = document.createElement('canvas');
    canvas.width = 80;
    canvas.height = 160;
    const ctx = canvas.getContext('2d')!;

    // Enable smooth rendering
    ctx.imageSmoothingEnabled = true;

    // Body (overalls)
    const bodyGradient = ctx.createLinearGradient(0, 60, 0, 140);
    bodyGradient.addColorStop(0, '#4a90e2');
    bodyGradient.addColorStop(1, '#2c5aa0');
    ctx.fillStyle = bodyGradient;
    ctx.fillRect(15, 60, 50, 80);

    // Shirt
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(20, 70, 40, 30);

    // Head
    const headGradient = ctx.createRadialGradient(40, 35, 5, 40, 35, 20);
    headGradient.addColorStop(0, '#fdbcb4');
    headGradient.addColorStop(1, '#e8a598');
    ctx.fillStyle = headGradient;
    ctx.beginPath();
    ctx.arc(40, 35, 18, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = '#8b4513';
    ctx.beginPath();
    ctx.arc(40, 25, 20, Math.PI, 2 * Math.PI);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(35, 32, 3, 0, Math.PI * 2);
    ctx.arc(45, 32, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(35, 32, 1.5, 0, Math.PI * 2);
    ctx.arc(45, 32, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Nose
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(40, 37, 1, 0, Math.PI * 2);
    ctx.fill();

    // Mouth
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(40, 42, 3, 0, Math.PI);
    ctx.stroke();

    // Arms
    ctx.fillStyle = '#fdbcb4';
    ctx.fillRect(5, 75, 12, 35);
    ctx.fillRect(63, 75, 12, 35);

    // Legs
    ctx.fillStyle = '#2c5aa0';
    ctx.fillRect(25, 140, 12, 20);
    ctx.fillRect(43, 140, 12, 20);

    // Shoes
    ctx.fillStyle = '#654321';
    ctx.fillRect(22, 155, 18, 5);
    ctx.fillRect(40, 155, 18, 5);

    const img = new Image();
    img.onload = () => this.images.set('farmer', img);
    img.src = canvas.toDataURL();
  }

  private createEquippedFarmerSprite(): void {
    const canvas = document.createElement('canvas');
    canvas.width = 80;
    canvas.height = 160;
    const ctx = canvas.getContext('2d')!;

    ctx.imageSmoothingEnabled = true;

    // Body (overalls)
    const bodyGradient = ctx.createLinearGradient(0, 60, 0, 140);
    bodyGradient.addColorStop(0, '#4a90e2');
    bodyGradient.addColorStop(1, '#2c5aa0');
    ctx.fillStyle = bodyGradient;
    ctx.fillRect(15, 60, 50, 80);

    // Apron
    const apronGradient = ctx.createLinearGradient(0, 70, 0, 120);
    apronGradient.addColorStop(0, '#ffffff');
    apronGradient.addColorStop(1, '#f0f0f0');
    ctx.fillStyle = apronGradient;
    ctx.fillRect(18, 70, 44, 50);

    // Apron strings
    ctx.strokeStyle = '#cccccc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, 75);
    ctx.lineTo(10, 65);
    ctx.moveTo(62, 75);
    ctx.lineTo(70, 65);
    ctx.stroke();

    // Head
    const headGradient = ctx.createRadialGradient(40, 35, 5, 40, 35, 20);
    headGradient.addColorStop(0, '#fdbcb4');
    headGradient.addColorStop(1, '#e8a598');
    ctx.fillStyle = headGradient;
    ctx.beginPath();
    ctx.arc(40, 35, 18, 0, Math.PI * 2);
    ctx.fill();

    // Straw Hat
    const hatGradient = ctx.createLinearGradient(0, 15, 0, 30);
    hatGradient.addColorStop(0, '#f4d03f');
    hatGradient.addColorStop(1, '#d4ac0d');
    ctx.fillStyle = hatGradient;

    // Hat brim
    ctx.beginPath();
    ctx.ellipse(40, 25, 28, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hat crown
    ctx.beginPath();
    ctx.ellipse(40, 20, 18, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hat band
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(22, 22, 36, 3);

    // Eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(35, 32, 3, 0, Math.PI * 2);
    ctx.arc(45, 32, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(35, 32, 1.5, 0, Math.PI * 2);
    ctx.arc(45, 32, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Nose
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(40, 37, 1, 0, Math.PI * 2);
    ctx.fill();

    // Mouth (happy)
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(40, 40, 4, 0, Math.PI);
    ctx.stroke();

    // Arms
    ctx.fillStyle = '#fdbcb4';
    ctx.fillRect(5, 75, 12, 35);
    ctx.fillRect(63, 75, 12, 35);

    // Legs
    ctx.fillStyle = '#2c5aa0';
    ctx.fillRect(25, 140, 12, 20);
    ctx.fillRect(43, 140, 12, 20);

    // Shoes
    ctx.fillStyle = '#654321';
    ctx.fillRect(22, 155, 18, 5);
    ctx.fillRect(40, 155, 18, 5);

    const img = new Image();
    img.onload = () => this.images.set('farmerEquipped', img);
    img.src = canvas.toDataURL();
  }

  private createApronSprite(): void {
    const canvas = document.createElement('canvas');
    canvas.width = 40;
    canvas.height = 40;
    const ctx = canvas.getContext('2d')!;

    ctx.imageSmoothingEnabled = true;

    // Apron shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.fillRect(2, 2, 36, 36);

    // Apron main body
    const gradient = ctx.createLinearGradient(0, 0, 0, 40);
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(1, '#f8f8f8');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 36, 36);

    // Apron pocket
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(8, 20, 20, 12);
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    ctx.strokeRect(8, 20, 20, 12);

    // Apron strings
    ctx.strokeStyle = '#d0d0d0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(5, 5);
    ctx.lineTo(0, 0);
    ctx.moveTo(31, 5);
    ctx.lineTo(36, 0);
    ctx.stroke();

    // Highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.fillRect(2, 2, 32, 8);

    const img = new Image();
    img.onload = () => this.images.set('apron', img);
    img.src = canvas.toDataURL();
  }

  private createHatSprite(): void {
    const canvas = document.createElement('canvas');
    canvas.width = 40;
    canvas.height = 40;
    const ctx = canvas.getContext('2d')!;

    ctx.imageSmoothingEnabled = true;

    // Hat shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.beginPath();
    ctx.ellipse(22, 22, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hat brim
    const brimGradient = ctx.createLinearGradient(0, 15, 0, 25);
    brimGradient.addColorStop(0, '#f4d03f');
    brimGradient.addColorStop(1, '#d4ac0d');
    ctx.fillStyle = brimGradient;
    ctx.beginPath();
    ctx.ellipse(20, 20, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hat crown
    const crownGradient = ctx.createLinearGradient(0, 10, 0, 20);
    crownGradient.addColorStop(0, '#f7dc6f');
    crownGradient.addColorStop(1, '#f4d03f');
    ctx.fillStyle = crownGradient;
    ctx.beginPath();
    ctx.ellipse(20, 15, 12, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hat band
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(8, 17, 24, 2);

    // Highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.ellipse(18, 12, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    const img = new Image();
    img.onload = () => this.images.set('hat', img);
    img.src = canvas.toDataURL();
  }

  private createUmbrellaSprite(): void {
    const canvas = document.createElement('canvas');
    canvas.width = 40;
    canvas.height = 40;
    const ctx = canvas.getContext('2d')!;

    ctx.imageSmoothingEnabled = true;

    // Umbrella handle
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(20, 35);
    ctx.lineTo(20, 15);
    ctx.stroke();

    // Umbrella canopy
    const gradient = ctx.createLinearGradient(0, 10, 0, 25);
    gradient.addColorStop(0, '#3498db');
    gradient.addColorStop(1, '#2980b9');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(20, 15, 15, 0, Math.PI);
    ctx.fill();

    // Umbrella ribs
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI;
      const x = 20 + Math.cos(angle) * 15;
      const y = 15 + Math.sin(angle) * 15;
      ctx.beginPath();
      ctx.moveTo(20, 15);
      ctx.lineTo(x, y);
      ctx.stroke();
    }

    const img = new Image();
    img.onload = () => this.images.set('umbrella', img);
    img.src = canvas.toDataURL();
  }

  private createBootsSprite(): void {
    const canvas = document.createElement('canvas');
    canvas.width = 40;
    canvas.height = 40;
    const ctx = canvas.getContext('2d')!;

    ctx.imageSmoothingEnabled = true;

    // Left boot
    const bootGradient = ctx.createLinearGradient(0, 20, 0, 35);
    bootGradient.addColorStop(0, '#8b4513');
    bootGradient.addColorStop(1, '#654321');
    ctx.fillStyle = bootGradient;
    ctx.fillRect(5, 20, 12, 15);
    ctx.fillRect(3, 30, 16, 8);

    // Right boot
    ctx.fillRect(23, 20, 12, 15);
    ctx.fillRect(21, 30, 16, 8);

    // Boot laces
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(8, 22);
    ctx.lineTo(14, 22);
    ctx.moveTo(8, 26);
    ctx.lineTo(14, 26);
    ctx.moveTo(26, 22);
    ctx.lineTo(32, 22);
    ctx.moveTo(26, 26);
    ctx.lineTo(32, 26);
    ctx.stroke();

    const img = new Image();
    img.onload = () => this.images.set('boots', img);
    img.src = canvas.toDataURL();
  }

  private createGlovesSprite(): void {
    const canvas = document.createElement('canvas');
    canvas.width = 40;
    canvas.height = 40;
    const ctx = canvas.getContext('2d')!;

    ctx.imageSmoothingEnabled = true;

    // Left glove
    const gloveGradient = ctx.createLinearGradient(0, 15, 0, 30);
    gloveGradient.addColorStop(0, '#e74c3c');
    gloveGradient.addColorStop(1, '#c0392b');
    ctx.fillStyle = gloveGradient;
    
    // Glove palm
    ctx.beginPath();
    ctx.ellipse(10, 22, 8, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Thumb
    ctx.beginPath();
    ctx.ellipse(6, 18, 3, 5, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // Right glove
    ctx.beginPath();
    ctx.ellipse(30, 22, 8, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Thumb
    ctx.beginPath();
    ctx.ellipse(34, 18, 3, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();

    // Glove cuffs
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(2, 30, 16, 4);
    ctx.fillRect(22, 30, 16, 4);

    const img = new Image();
    img.onload = () => this.images.set('gloves', img);
    img.src = canvas.toDataURL();
  }

  private createGoodPotatoSprite(): void {
    const canvas = document.createElement('canvas');
    canvas.width = 20;
    canvas.height = 20;
    const ctx = canvas.getContext('2d')!;

    ctx.imageSmoothingEnabled = true;

    // Potato shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(11, 11, 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Potato body
    const gradient = ctx.createRadialGradient(8, 8, 2, 10, 10, 8);
    gradient.addColorStop(0, '#d4a574');
    gradient.addColorStop(0.7, '#b8956a');
    gradient.addColorStop(1, '#8b7355');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(10, 10, 7, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Potato eyes (indentations)
    ctx.fillStyle = '#8b7355';
    ctx.beginPath();
    ctx.arc(7, 8, 1, 0, Math.PI * 2);
    ctx.arc(13, 9, 0.8, 0, Math.PI * 2);
    ctx.arc(9, 12, 0.6, 0, Math.PI * 2);
    ctx.fill();

    // Highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.ellipse(8, 7, 3, 2, 0.2, 0, Math.PI * 2);
    ctx.fill();

    const img = new Image();
    img.onload = () => this.images.set('goodPotato', img);
    img.src = canvas.toDataURL();
  }

  private createRottenPotatoSprite(): void {
    const canvas = document.createElement('canvas');
    canvas.width = 20;
    canvas.height = 20;
    const ctx = canvas.getContext('2d')!;

    ctx.imageSmoothingEnabled = true;

    // Potato shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.ellipse(11, 11, 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rotten potato body
    const gradient = ctx.createRadialGradient(8, 8, 2, 10, 10, 8);
    gradient.addColorStop(0, '#4a5d23');
    gradient.addColorStop(0.7, '#2f3d15');
    gradient.addColorStop(1, '#1a2208');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(10, 10, 7, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Mold spots
    ctx.fillStyle = '#0f1f00';
    ctx.beginPath();
    ctx.arc(6, 7, 1.5, 0, Math.PI * 2);
    ctx.arc(12, 11, 1.2, 0, Math.PI * 2);
    ctx.arc(8, 13, 0.8, 0, Math.PI * 2);
    ctx.fill();

    // Green mold
    ctx.fillStyle = '#2d5016';
    ctx.beginPath();
    ctx.arc(7, 8, 0.8, 0, Math.PI * 2);
    ctx.arc(11, 12, 0.6, 0, Math.PI * 2);
    ctx.fill();

    // Stink lines
    ctx.strokeStyle = 'rgba(100, 150, 50, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(5, 3);
    ctx.lineTo(4, 1);
    ctx.moveTo(10, 2);
    ctx.lineTo(9, 0);
    ctx.moveTo(15, 4);
    ctx.lineTo(16, 2);
    ctx.stroke();

    const img = new Image();
    img.onload = () => this.images.set('rottenPotato', img);
    img.src = canvas.toDataURL();
  }

  private createSnailSprite(): void {
    const canvas = document.createElement('canvas');
    canvas.width = 30;
    canvas.height = 30;
    const ctx = canvas.getContext('2d')!;

    ctx.imageSmoothingEnabled = true;

    // Snail shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(16, 16, 12, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Snail body
    const bodyGradient = ctx.createRadialGradient(12, 18, 2, 15, 15, 10);
    bodyGradient.addColorStop(0, '#ffa726');
    bodyGradient.addColorStop(0.7, '#ff9800');
    bodyGradient.addColorStop(1, '#f57c00');
    ctx.fillStyle = bodyGradient;
    ctx.beginPath();
    ctx.ellipse(15, 15, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shell
    const shellGradient = ctx.createRadialGradient(15, 12, 2, 15, 12, 8);
    shellGradient.addColorStop(0, '#8d6e63');
    shellGradient.addColorStop(0.6, '#6d4c41');
    shellGradient.addColorStop(1, '#4e342e');
    ctx.fillStyle = shellGradient;
    ctx.beginPath();
    ctx.arc(15, 12, 8, 0, Math.PI * 2);
    ctx.fill();

    // Shell spiral
    ctx.strokeStyle = '#3e2723';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(15, 12, 6, 0, Math.PI * 1.5);
    ctx.stroke();

    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(15, 12, 4, 0, Math.PI);
    ctx.stroke();

    // Eye stalks
    ctx.strokeStyle = '#ff9800';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, 15);
    ctx.lineTo(8, 10);
    ctx.moveTo(20, 15);
    ctx.lineTo(22, 10);
    ctx.stroke();

    // Eyes
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(8, 10, 1.5, 0, Math.PI * 2);
    ctx.arc(22, 10, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Eye highlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(8.5, 9.5, 0.5, 0, Math.PI * 2);
    ctx.arc(22.5, 9.5, 0.5, 0, Math.PI * 2);
    ctx.fill();

    // Body highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.ellipse(12, 13, 4, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    const img = new Image();
    img.onload = () => this.images.set('snail', img);
    img.src = canvas.toDataURL();
  }

  private createHouseBackground(): void {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 600;
    const ctx = canvas.getContext('2d')!;

    // Wall gradient
    const wallGradient = ctx.createLinearGradient(0, 0, 0, 500);
    wallGradient.addColorStop(0, '#d4a574');
    wallGradient.addColorStop(1, '#b8956a');
    ctx.fillStyle = wallGradient;
    ctx.fillRect(0, 0, 800, 500);

    // Wood planks
    ctx.strokeStyle = '#8b7355';
    ctx.lineWidth = 2;
    for (let i = 0; i < 800; i += 60) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 500);
      ctx.stroke();
    }

    // Horizontal wood lines
    for (let i = 0; i < 500; i += 80) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(800, i);
      ctx.stroke();
    }

    // Floor
    const floorGradient = ctx.createLinearGradient(0, 500, 0, 600);
    floorGradient.addColorStop(0, '#8b4513');
    floorGradient.addColorStop(1, '#654321');
    ctx.fillStyle = floorGradient;
    ctx.fillRect(0, 500, 800, 100);

    // Floor boards
    ctx.strokeStyle = '#4a2c17';
    ctx.lineWidth = 1;
    for (let i = 0; i < 800; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 500);
      ctx.lineTo(i, 600);
      ctx.stroke();
    }

    // Window
    ctx.fillStyle = '#87ceeb';
    ctx.fillRect(100, 100, 120, 80);
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 4;
    ctx.strokeRect(100, 100, 120, 80);

    // Window cross
    ctx.beginPath();
    ctx.moveTo(160, 100);
    ctx.lineTo(160, 180);
    ctx.moveTo(100, 140);
    ctx.lineTo(220, 140);
    ctx.stroke();

    // Furniture - Table
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(300, 350, 100, 60);
    ctx.fillRect(310, 410, 10, 40);
    ctx.fillRect(380, 410, 10, 40);

    // Furniture - Chair
    ctx.fillStyle = '#654321';
    ctx.fillRect(250, 380, 40, 40);
    ctx.fillRect(250, 320, 40, 60);

    const img = new Image();
    img.onload = () => this.images.set('house', img);
    img.src = canvas.toDataURL();
  }

  private createYardBackground(): void {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 600;
    const ctx = canvas.getContext('2d')!;

    // Sky gradient
    const skyGradient = ctx.createLinearGradient(0, 0, 0, 200);
    skyGradient.addColorStop(0, '#87ceeb');
    skyGradient.addColorStop(1, '#98fb98');
    ctx.fillStyle = skyGradient;
    ctx.fillRect(0, 0, 800, 200);

    // Ground gradient
    const groundGradient = ctx.createLinearGradient(0, 200, 0, 600);
    groundGradient.addColorStop(0, '#9acd32');
    groundGradient.addColorStop(0.3, '#7cb342');
    groundGradient.addColorStop(1, '#558b2f');
    ctx.fillStyle = groundGradient;
    ctx.fillRect(0, 200, 800, 400);

    // Clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    for (let i = 0; i < 5; i++) {
      const x = (i * 180) + 50;
      const y = 30 + Math.random() * 60;
      ctx.beginPath();
      ctx.arc(x, y, 20, 0, Math.PI * 2);
      ctx.arc(x + 15, y, 25, 0, Math.PI * 2);
      ctx.arc(x + 30, y, 20, 0, Math.PI * 2);
      ctx.fill();
    }

    // Grass texture
    ctx.strokeStyle = '#4caf50';
    ctx.lineWidth = 1;
    for (let x = 0; x < 800; x += 8) {
      for (let y = 220; y < 600; y += 12) {
        if (Math.random() > 0.6) {
          const grassHeight = 4 + Math.random() * 6;
          ctx.beginPath();
          ctx.moveTo(x + Math.random() * 4, y);
          ctx.lineTo(x + Math.random() * 4, y - grassHeight);
          ctx.stroke();
        }
      }
    }

    // Dirt patches for farming
    ctx.fillStyle = 'rgba(139, 69, 19, 0.6)';
    for (let i = 0; i < 8; i++) {
      const x = 100 + (i % 4) * 150 + Math.random() * 50;
      const y = 300 + Math.floor(i / 4) * 120 + Math.random() * 50;
      ctx.beginPath();
      ctx.ellipse(x, y, 30 + Math.random() * 20, 20 + Math.random() * 15, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fence
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(0, 180, 800, 8);
    for (let i = 0; i < 800; i += 60) {
      ctx.fillRect(i, 160, 4, 40);
    }

    // Trees in background
    ctx.fillStyle = '#654321';
    ctx.fillRect(50, 120, 8, 60);
    ctx.fillRect(700, 100, 10, 80);

    ctx.fillStyle = '#228b22';
    ctx.beginPath();
    ctx.arc(54, 120, 25, 0, Math.PI * 2);
    ctx.arc(705, 100, 30, 0, Math.PI * 2);
    ctx.fill();

    const img = new Image();
    img.onload = () => this.images.set('yard', img);
    img.src = canvas.toDataURL();
  }

  private createBarnSprites(): void {
    // Create barn1 - Traditional red barn
    const canvas1 = document.createElement('canvas');
    canvas1.width = 120;
    canvas1.height = 100;
    const ctx1 = canvas1.getContext('2d')!;

    // Barn body
    const barnGradient = ctx1.createLinearGradient(0, 30, 0, 90);
    barnGradient.addColorStop(0, '#cc0000');
    barnGradient.addColorStop(1, '#990000');
    ctx1.fillStyle = barnGradient;
    ctx1.fillRect(10, 30, 100, 60);

    // Barn roof
    ctx1.fillStyle = '#654321';
    ctx1.beginPath();
    ctx1.moveTo(5, 30);
    ctx1.lineTo(60, 5);
    ctx1.lineTo(115, 30);
    ctx1.closePath();
    ctx1.fill();

    // Barn doors
    ctx1.fillStyle = '#8b4513';
    ctx1.fillRect(45, 50, 30, 40);
    ctx1.strokeStyle = '#654321';
    ctx1.lineWidth = 2;
    ctx1.strokeRect(45, 50, 30, 40);
    ctx1.beginPath();
    ctx1.moveTo(60, 50);
    ctx1.lineTo(60, 90);
    ctx1.stroke();

    // Windows
    ctx1.fillStyle = '#ffff99';
    ctx1.fillRect(20, 40, 15, 15);
    ctx1.fillRect(85, 40, 15, 15);

    const img1 = new Image();
    img1.onload = () => this.images.set('barn1', img1);
    img1.src = canvas1.toDataURL();

    // Create barn2 - Modern barn
    const canvas2 = document.createElement('canvas');
    canvas2.width = 120;
    canvas2.height = 100;
    const ctx2 = canvas2.getContext('2d')!;

    // Modern barn body
    const modernGradient = ctx2.createLinearGradient(0, 30, 0, 90);
    modernGradient.addColorStop(0, '#2c3e50');
    modernGradient.addColorStop(1, '#34495e');
    ctx2.fillStyle = modernGradient;
    ctx2.fillRect(10, 30, 100, 60);

    // Metal roof
    ctx2.fillStyle = '#7f8c8d';
    ctx2.beginPath();
    ctx2.moveTo(5, 30);
    ctx2.lineTo(60, 5);
    ctx2.lineTo(115, 30);
    ctx2.closePath();
    ctx2.fill();

    // Large sliding door
    ctx2.fillStyle = '#95a5a6';
    ctx2.fillRect(35, 45, 50, 45);
    ctx2.strokeStyle = '#2c3e50';
    ctx2.lineWidth = 3;
    ctx2.strokeRect(35, 45, 50, 45);

    const img2 = new Image();
    img2.onload = () => this.images.set('barn2', img2);
    img2.src = canvas2.toDataURL();
  }

  private createTractorSprite(): void {
    const canvas = document.createElement('canvas');
    canvas.width = 80;
    canvas.height = 50;
    const ctx = canvas.getContext('2d')!;

    ctx.imageSmoothingEnabled = true;

    // Tractor body
    const bodyGradient = ctx.createLinearGradient(0, 15, 0, 40);
    bodyGradient.addColorStop(0, '#27ae60');
    bodyGradient.addColorStop(1, '#229954');
    ctx.fillStyle = bodyGradient;
    ctx.fillRect(20, 15, 45, 25);

    // Tractor cab
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(25, 10, 25, 20);

    // Windows
    ctx.fillStyle = '#85c1e9';
    ctx.fillRect(27, 12, 8, 8);
    ctx.fillRect(40, 12, 8, 8);

    // Front wheel (smaller)
    ctx.fillStyle = '#2c3e50';
    ctx.beginPath();
    ctx.arc(30, 35, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#34495e';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Rear wheel (larger)
    ctx.fillStyle = '#2c3e50';
    ctx.beginPath();
    ctx.arc(55, 35, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#34495e';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Exhaust pipe
    ctx.fillStyle = '#7f8c8d';
    ctx.fillRect(22, 8, 3, 12);

    // Headlights
    ctx.fillStyle = '#f4d03f';
    ctx.beginPath();
    ctx.arc(20, 20, 3, 0, Math.PI * 2);
    ctx.fill();

    const img = new Image();
    img.onload = () => this.images.set('tractor', img);
    img.src = canvas.toDataURL();
  }

  private createPotatoVarieties(): void {
    // Red potato
    this.createPotatoVariety('potatoRed', '#cc6666', '#aa4444');
    
    // Yellow potato
    this.createPotatoVariety('potatoYellow', '#f4d03f', '#d4ac0d');
    
    // Purple potato
    this.createPotatoVariety('potatoPurple', '#8e44ad', '#6c3483');
    
    // Sweet potato
    this.createPotatoVariety('potatoSweet', '#e67e22', '#d35400');
  }

  private createPotatoVariety(key: string, color1: string, color2: string): void {
    const canvas = document.createElement('canvas');
    canvas.width = 20;
    canvas.height = 20;
    const ctx = canvas.getContext('2d')!;

    ctx.imageSmoothingEnabled = true;

    // Potato shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(11, 11, 8, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Potato body with custom colors
    const gradient = ctx.createRadialGradient(8, 8, 2, 10, 10, 8);
    gradient.addColorStop(0, color1);
    gradient.addColorStop(0.7, color2);
    gradient.addColorStop(1, color2);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(10, 10, 7, 5, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Potato eyes
    ctx.fillStyle = color2;
    ctx.beginPath();
    ctx.arc(7, 8, 1, 0, Math.PI * 2);
    ctx.arc(13, 9, 0.8, 0, Math.PI * 2);
    ctx.arc(9, 12, 0.6, 0, Math.PI * 2);
    ctx.fill();

    // Highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.ellipse(8, 7, 3, 2, 0.2, 0, Math.PI * 2);
    ctx.fill();

    const img = new Image();
    img.onload = () => this.images.set(key, img);
    img.src = canvas.toDataURL();
  }

  private createSnailVarieties(): void {
    // Garden snail (green)
    this.createSnailVariety('snailGarden', '#27ae60', '#229954');
    
    // Slug (brown/yellow)
    this.createSnailVariety('snailSlug', '#f39c12', '#e67e22');
    
    // Fast snail (blue)
    this.createSnailVariety('snailFast', '#3498db', '#2980b9');
  }

  private createSnailVariety(key: string, bodyColor: string, shellColor: string): void {
    const canvas = document.createElement('canvas');
    canvas.width = 30;
    canvas.height = 30;
    const ctx = canvas.getContext('2d')!;

    ctx.imageSmoothingEnabled = true;

    // Snail shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.beginPath();
    ctx.ellipse(16, 16, 12, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Snail body with custom color
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(15, 15, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shell with custom color
    ctx.fillStyle = shellColor;
    ctx.beginPath();
    ctx.arc(15, 12, 8, 0, Math.PI * 2);
    ctx.fill();

    // Shell spiral
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(15, 12, 6, 0, Math.PI * 1.5);
    ctx.stroke();

    // Eye stalks
    ctx.strokeStyle = bodyColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, 15);
    ctx.lineTo(8, 10);
    ctx.moveTo(20, 15);
    ctx.lineTo(22, 10);
    ctx.stroke();

    // Eyes
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(8, 10, 1.5, 0, Math.PI * 2);
    ctx.arc(22, 10, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Eye highlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(8.5, 9.5, 0.5, 0, Math.PI * 2);
    ctx.arc(22.5, 9.5, 0.5, 0, Math.PI * 2);
    ctx.fill();

    const img = new Image();
    img.onload = () => this.images.set(key, img);
    img.src = canvas.toDataURL();
  }
}