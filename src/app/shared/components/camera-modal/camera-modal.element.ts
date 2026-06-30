class PwaCameraModalElement extends HTMLElement {
  facingMode: string = 'environment';
  private stream: MediaStream | null = null;
  private overlay: HTMLDivElement | null = null;

  async present(): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: this.facingMode },
          audio: false,
        });
      } catch (err) {
        reject(err);
        return;
      }

      this.overlay = document.createElement('div');
      this.overlay.style.cssText = [
        'position:fixed', 'top:0', 'left:0', 'width:100%', 'height:100%',
        'background:black', 'z-index:99999',
        'display:flex', 'flex-direction:column',
        'align-items:center', 'justify-content:center',
      ].join(';');

      const video = document.createElement('video');
      video.style.cssText = 'width:100%;max-height:80vh;object-fit:cover;';
      video.srcObject = this.stream;
      video.autoplay = true;
      video.playsInline = true;

      const captureBtn = document.createElement('button');
      captureBtn.innerText = '📷';
      captureBtn.style.cssText = [
        'margin-top:20px', 'width:70px', 'height:70px',
        'border-radius:50%', 'font-size:30px',
        'border:none', 'background:white', 'cursor:pointer',
      ].join(';');

      const closeBtn = document.createElement('button');
      closeBtn.innerText = '✕';
      closeBtn.style.cssText = [
        'position:absolute', 'top:20px', 'right:20px',
        'background:rgba(255,255,255,0.3)', 'border:none',
        'color:white', 'font-size:24px', 'cursor:pointer',
        'width:44px', 'height:44px', 'border-radius:50%',
      ].join(';');

      captureBtn.addEventListener('click', () => {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d')!.drawImage(video, 0, 0);
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], `photo_${Date.now()}.jpeg`, { type: 'image/jpeg' });
            this.dispatchEvent(new CustomEvent('onPhoto', { detail: file }));
          }
          this.dismiss();
          resolve();
        }, 'image/jpeg', 1.0);
      });

      closeBtn.addEventListener('click', () => {
        this.dismiss();
        resolve();
      });

      this.overlay.appendChild(video);
      this.overlay.appendChild(captureBtn);
      this.overlay.appendChild(closeBtn);
      document.body.appendChild(this.overlay);
    });
  }

  dismiss(): void {
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    if (this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }
  }
}

if (!customElements.get('pwa-camera-modal')) {
  customElements.define('pwa-camera-modal', PwaCameraModalElement);
}
