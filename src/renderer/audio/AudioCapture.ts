export class AudioCapture {
  private stream: MediaStream | null = null;

  async requestSystemAudio(): Promise<MediaStream> {
    // This triggers the setDisplayMediaRequestHandler in main process
    // which auto-selects the screen and injects loopback audio
    this.stream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: true,
    });

    // Remove the video track - we only need audio
    this.stream.getVideoTracks().forEach((track) => {
      track.stop();
      this.stream!.removeTrack(track);
    });

    return this.stream;
  }

  stop(): void {
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
  }
}
