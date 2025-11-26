/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WALLETCONNECT_PROJECT_ID: string;
  readonly VITE_AUCTION_CONTRACT_ADDRESS: string;
  readonly VITE_CHAIN_ID: string;
  readonly VITE_FHE_ENABLED: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
