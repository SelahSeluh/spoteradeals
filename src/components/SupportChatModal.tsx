import React from 'react';
import {DiscoveryContactPage} from '../pages/DiscoveryHelpPage';
export const SupportChatModal:React.FC<{isOpen:boolean;onClose:()=>void}>=({isOpen,onClose})=>{if(!isOpen)return null;return <div role="dialog" aria-modal="true" aria-label="Contact support" className="fixed inset-0 z-50 bg-white overflow-auto"><button className="fn-outline m-4" onClick={onClose}>Close</button><DiscoveryContactPage/></div>};
