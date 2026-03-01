'use client';

import Header from '@/components/Header';
import LeftPanel from '@/components/LeftPanel';
import Simulator from '@/components/Simulator/Simulator';
import ChatPanel from '@/components/Chat/ChatPanel';
import { useStore } from '@/lib/store';

export default function Home() {
  const { leftPanelOpen } = useStore();

  return (
    <>
      <Header />

      <div
        className={`main-layout ${leftPanelOpen ? 'left-open' : ''}`}
      >
        <LeftPanel />
        <Simulator />
        <ChatPanel />
      </div>
    </>
  );
}
