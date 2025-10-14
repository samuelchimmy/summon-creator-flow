// Reown AppKit Configuration for Summon
import { createAppKit } from '@reown/appkit/react';
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi';
import { base, baseSepolia } from 'viem/chains';
import type { AppKitNetwork } from '@reown/appkit/networks';

// 1. Get projectId from environment variables
const projectId = import.meta.env.VITE_REOWN_PROJECT_ID;

if (!projectId) {
  throw new Error("VITE_REOWN_PROJECT_ID is not set");
}

// 2. Create metadata object for Summon
const metadata = {
  name: 'Summon',
  description: 'A miniapp for creators to book and manage meetings directly within Farcaster. Simple, secure, and built on Base.',
  url: import.meta.env.VITE_APP_URL || 'https://summon.app',
  icons: [`${import.meta.env.VITE_APP_URL || 'https://summon.app'}/favicon.ico`]
};

// 3. Define the networks (cast to AppKitNetwork for compatibility)
const networks = [base, baseSepolia] as [AppKitNetwork, ...AppKitNetwork[]];

// 4. Create the Wagmi Adapter
const wagmiAdapter = new WagmiAdapter({
  networks,
  projectId,
  ssr: false
});

// 5. Create the AppKit instance
createAppKit({
  adapters: [wagmiAdapter],
  projectId,
  networks,
  metadata,
  defaultNetwork: base,
  features: {
    analytics: true,
    email: true,
    socials: ["farcaster", "google", "x", "discord"],
    connectMethodsOrder: ["social", "email", "wallet"]
  },
  themeMode: 'dark',
  themeVariables: {
    '--w3m-accent': 'hsl(var(--primary))',
    '--w3m-color-mix': 'hsl(var(--primary))',
    '--w3m-color-mix-strength': 20,
    '--w3m-border-radius-master': '0.75rem',
  }
});

export const wagmiConfig = wagmiAdapter.wagmiConfig;
