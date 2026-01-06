"use client";

import {PrivyProvider} from '@privy-io/react-auth';
import { Toaster } from '@/components/ui/sonner';

export default function Providers({children}: {children: React.ReactNode}) {
  return (
    <PrivyProvider
      appId={process.env.NEXT_PUBLIC_PRIVY_APP_ID!}
      clientId={process.env.NEXT_PUBLIC_PRIVY_CLIENT_ID!}
      config={{
        embeddedWallets: {
          ethereum: {
            createOnLogin: 'all-users'
          }
        }
      }}
    >
      <Toaster richColors/>
      {children}
    </PrivyProvider>
  );
}