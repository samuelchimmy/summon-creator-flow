import sdk from '@farcaster/frame-sdk';

export interface FarcasterUser {
  fid: number;
  username: string;
  displayName: string;
  pfpUrl: string;
  custody?: string;
  verifications?: string[];
}

class FarcasterSDK {
  private isReady = false;

  async init() {
    if (this.isReady) return;
    
    try {
      const context = await sdk.context;
      console.log('Farcaster SDK initialized:', context);
      this.isReady = true;
    } catch (error) {
      console.warn('Not running in Farcaster environment:', error);
    }
  }

  async getCurrentUser(): Promise<FarcasterUser | null> {
    try {
      await this.init();
      const context = await sdk.context;
      
      if (!context?.user) {
        return null;
      }

      return {
        fid: context.user.fid,
        username: context.user.username || '',
        displayName: context.user.displayName || '',
        pfpUrl: context.user.pfpUrl || '',
      };
    } catch (error) {
      console.error('Failed to get Farcaster user:', error);
      return null;
    }
  }

  async shareUrl(url: string, text: string) {
    try {
      await this.init();
      
      // Use openUrl to share - this will open Warpcast with the content
      const shareUrl = `https://warpcast.com/~/compose?text=${encodeURIComponent(text)}&embeds[]=${encodeURIComponent(url)}`;
      await sdk.actions.openUrl(shareUrl);

      return { success: true };
    } catch (error) {
      console.error('Failed to share:', error);
      return { success: false, error };
    }
  }

  async openUrl(url: string) {
    try {
      await this.init();
      await sdk.actions.openUrl(url);
      return { success: true };
    } catch (error) {
      console.error('Failed to open URL:', error);
      return { success: false, error };
    }
  }

  isInFarcaster(): boolean {
    return this.isReady;
  }
}

export const farcaster = new FarcasterSDK();
