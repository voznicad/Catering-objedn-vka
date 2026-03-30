import React, { useState, useEffect, useMemo } from 'react';
import { 
  collection, 
  addDoc, 
  serverTimestamp, 
  getDocFromServer,
  doc
} from 'firebase/firestore';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  User,
  signOut
} from 'firebase/auth';
import { db, auth } from './firebase';
import { MENU_DATA, CATEGORIES, MenuItem } from './menuData';
import { 
  ShoppingCart, 
  ChevronRight, 
  Check, 
  Plus, 
  Minus, 
  Send, 
  AlertCircle,
  X,
  Menu as MenuIcon,
  FileText,
  Download,
  Calendar,
  Users,
  MapPin,
  Clock,
  LayoutGrid,
  List,
  UtensilsCrossed,
  Instagram,
  Facebook,
  Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

// --- Error Handling ---
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    providerInfo: any[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      providerInfo: auth.currentUser?.providerData.map(p => ({
        providerId: p.providerId,
        displayName: p.displayName,
        email: p.email,
        photoUrl: p.photoURL
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// --- Error Boundary ---
function ErrorBoundary({ children }: { children: React.ReactNode }) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const handleError = (error: ErrorEvent) => {
      console.error("Caught error:", error);
      setHasError(true);
    };
    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  if (hasError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-red-100">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-primary mb-2">Něco se nepovedlo</h2>
          <p className="text-muted mb-6">Omlouváme se, ale došlo k chybě. Zkuste to prosím znovu.</p>
          <button 
            onClick={() => window.location.reload()}
            className="w-full py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary-dark transition-colors"
          >
            Zkusit znovu
          </button>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}

// --- Main App ---
export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [emailSent, setEmailSent] = useState<boolean | null>(null);
  const [selectedItems, setSelectedItems] = useState<Record<string, number>>({});
  const [step, setStep] = useState<'menu' | 'form' | 'success' | 'print'>('menu');
  const [printData, setPrintData] = useState<any>(null);
  const [isPrintLoading, setIsPrintLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastInquiryId, setLastInquiryId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    eventType: 'Svatební',
    eventDate: '',
    arrivalTime: '',
    location: '',
    numPeople: '',
    note: '',
    customFood: '',
    includeInventory: false
  });

  const [logoClicks, setLogoClicks] = useState(0);

  // Handle print route and URL routing for public inquiry view
  useEffect(() => {
    const pathParts = window.location.pathname.split('/');
    const params = new URLSearchParams(window.location.search);
    const idFromQuery = params.get('id');
    
    if (pathParts[1] === 'print' && pathParts[2]) {
      const inquiryId = pathParts[2];
      setStep('print');
      fetchPrintData(inquiryId);
    } else if (idFromQuery) {
      setStep('print');
      fetchPrintData(idFromQuery);
      // Clean up URL
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const fetchPrintData = async (id: string) => {
    console.log("Fetching inquiry with ID:", id, "from database:", (db as any).databaseId);
    setIsPrintLoading(true);
    try {
      const docRef = doc(db, 'inquiries', id);
      const docSnap = await getDocFromServer(docRef);
      if (docSnap.exists()) {
        console.log("Inquiry found:", docSnap.data());
        setPrintData(docSnap.data());
        // Automatically trigger print after a short delay to ensure rendering
        setTimeout(() => {
          window.print();
        }, 1000);
      } else {
        console.error("No such inquiry found with ID:", id);
        alert("Poptávka nebyla nalezena (ID: " + id + ").");
      }
    } catch (error) {
      console.error("Error fetching print data:", error);
      alert("Chyba při načítání dat: " + (error instanceof Error ? error.message : String(error)));
    } finally {
      setIsPrintLoading(false);
    }
  };

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Test connection on boot
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    }
    testConnection();
  }, []);

  const cartItems = useMemo(() => {
    return (Object.entries(selectedItems) as [string, number][])
      .filter(([_, qty]) => qty > 0)
      .map(([id, qty]) => {
        const item = MENU_DATA.find(m => m.id === id);
        if (!item) return null;
        return { ...item, quantity: qty };
      })
      .filter((item): item is (MenuItem & { quantity: number }) => item !== null);
  }, [selectedItems]);

  const totalItemsCount: number = useMemo<number>(() => 
    cartItems.reduce((acc: number, curr: { quantity: number }) => acc + curr.quantity, 0)
  , [cartItems]);

  const handleAddItem = (id: string) => {
    setSelectedItems(prev => ({
      ...prev,
      [id]: 1
    }));
  };

  const handleRemoveItem = (id: string) => {
    setSelectedItems(prev => {
      const newQty = (prev[id] || 0) - 1;
      if (newQty <= 0) {
        const { [id]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [id]: newQty };
    });
  };

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleTestOrder = () => {
    const testItems = {
      [MENU_DATA[0].id]: 1,
      [MENU_DATA[1].id]: 1,
      [MENU_DATA[2].id]: 1,
    };
    setSelectedItems(testItems);
    setFormData({
      firstName: 'Test',
      lastName: 'Uživatel',
      email: 'voznicad@gmail.com',
      phone: '+420 123 456 789',
      eventType: 'Firemní',
      eventDate: '2026-12-24',
      arrivalTime: '18:00',
      location: 'Testovací adresa 123, Praha',
      numPeople: '20',
      note: 'Toto je zkušební objednávka pro testování systému.',
      includeInventory: true
    });
    setStep('form');
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const displayFormData = formData;

  const generatePDF = async () => {
    const element = document.getElementById('pdf-content');
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`poptavka_${formData.lastName}_${formData.eventDate}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Chyba při generování PDF. Zkuste to prosím znovu.");
    }
  };

  const sharePDF = async () => {
    const element = document.getElementById('pdf-content');
    if (!element) return;

    try {
      const canvas = await html2canvas(element, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      
      const blob = pdf.output('blob');
      const file = new File([blob], `poptavka_${formData.lastName}.pdf`, { type: 'application/pdf' });

      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: 'Poptávka cateringu',
            text: `Dobrý den, v příloze zasílám poptávku cateringu od ${formData.firstName} ${formData.lastName}.`,
          });
        } catch (shareError: any) {
          // Ignore cancellation errors
          if (shareError.name !== 'AbortError' && !shareError.message?.includes('canceled')) {
            console.error("Error sharing PDF:", shareError);
          }
        }
      } else {
        pdf.save(`poptavka_${formData.lastName}.pdf`);
        alert("PDF bylo staženo do vašeho zařízení.");
      }
    } catch (error) {
      console.error("Error sharing PDF:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    setIsSubmitting(true);
    const { numPeople, ...restFormData } = formData;
    const path = 'inquiries';
    try {
      // 1. Save to Database (Firestore)
      console.log("Saving inquiry to database:", (db as any).databaseId);
      const docRef = await addDoc(collection(db, path), {
        ...restFormData,
        numPeople: parseInt(numPeople) || 0,
        items: cartItems.map(item => ({ name: item.name, quantity: item.quantity })),
        createdAt: serverTimestamp(),
        recipients: ['voznicad@gmail.com', 'voznicavlastimil@seznam.cz']
      });

      console.log("Inquiry saved with ID:", docRef.id);
      setLastInquiryId(docRef.id);

      const publicLink = `${window.location.origin}/print/${docRef.id}`;

      // 2. Send Email via Server API
      try {
        const emailResponse = await fetch('/api/send-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            formData, 
            cartItems,
            inquiryId: docRef.id,
            publicLink
          }),
        });

        if (emailResponse.ok) {
          setEmailSent(true);
        } else {
          const errorData = await emailResponse.json();
          console.error("Failed to send automatic email:", errorData.error);
          setEmailSent(false);
        }
      } catch (err) {
        console.error("Error calling email API:", err);
        setEmailSent(false);
      }

      setStep('success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      setIsSubmitting(false);
    }
  };

  const itemsList = cartItems.map(item => `- ${item.name}`).join('\n');
  const summaryText = `Poptávka: ${formData.firstName} ${formData.lastName}, Tel: ${formData.phone}, Akce: ${formData.eventType}, Datum: ${formData.eventDate}, Položky: ${itemsList}`;

  if (step === 'print') {
    return <PrintView data={printData} isLoading={isPrintLoading} onBack={() => setStep('menu')} />;
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen selection:bg-primary selection:text-white">
        {/* Top Accent Bar */}
        <div className="h-2 bg-primary w-full sticky top-0 z-50" />
        
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-primary/10 py-4 sticky top-2 z-40 shadow-sm">
          <div className="container-max flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div 
                className="w-14 h-14 flex items-center justify-center cursor-pointer select-none"
                onClick={() => setLogoClicks(prev => prev + 1)}
              >
                <img 
                  src="/logo.png" 
                  alt="Catering Voznica Logo" 
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.parentElement!.innerHTML = '<div class="w-12 h-12 bg-primary text-white rounded-lg flex items-center justify-center shadow-lg shadow-primary/20"><svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-utensils-crossed"><path d="m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8"/><path d="M15 15 3.3 3.3a2 2 0 0 0-2.8 2.8L12 17.8V21a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3.2L22 22"/><path d="M13 18l2-2"/><path d="m11 14-1-1"/><path d="m10 9 2.3 2.3a3 3 0 0 1 0 4.2l-1.8 1.8a3 3 0 0 1-4.2 0L4 15"/><path d="m2 13 2 2"/></svg></div>';
                  }}
                />
              </div>
              <div>
                <a 
                  href="https://joyful-gumption-0a4d98.netlify.app/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:opacity-80 transition-opacity"
                >
                  <h1 className="text-xl font-bold text-primary leading-none">Catering Voznica</h1>
                </a>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button 
                onClick={() => totalItemsCount > 0 && setStep('form')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all relative ${totalItemsCount > 0 ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-gray-50 text-muted hover:bg-gray-100'}`}
              >
                <ShoppingCart className="w-5 h-5" />
                <span className="hidden sm:inline">Košík</span>
                {totalItemsCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full border-2 border-white">
                    {totalItemsCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>
        
        <main className="container-max py-8 relative">
          {/* Decorative green elements */}
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10" />
          <div className="absolute top-1/2 -left-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10" />
          
          <AnimatePresence mode="wait">
            {step === 'success' ? (
              <motion.div 
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="min-h-[80vh] flex items-center justify-center p-4"
              >
                {/* Hidden PDF Content */}
                <div id="pdf-content" className="fixed -left-[9999px] top-0 w-[210mm] bg-white p-12 text-[#0f172a] font-sans">
                  <div className="pb-6 mb-8 flex justify-between items-end" style={{ borderBottom: '2px solid #039a41' }}>
                    <div>
                      <h1 className="text-3xl font-bold mb-1" style={{ color: '#039a41' }}>Poptávka cateringu</h1>
                      <p className="text-[#475569] text-sm">Vytvořeno: {new Date().toLocaleDateString('cs-CZ')}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">Catering Služba</p>
                      <p className="text-xs text-[#475569]">www.vascatering.cz</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-12 mb-12">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: '#039a41' }}>Zákazník</h3>
                      <p className="font-bold text-lg">{displayFormData.firstName} {displayFormData.lastName}</p>
                      <p className="text-sm">{displayFormData.email}</p>
                      <p className="text-sm">{displayFormData.phone}</p>
                    </div>
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: '#039a41' }}>Detaily akce</h3>
                      <p className="text-sm"><span className="font-bold">Typ:</span> {displayFormData.eventType}</p>
                      <p className="text-sm"><span className="font-bold">Datum:</span> {displayFormData.eventDate}</p>
                      <p className="text-sm"><span className="font-bold">Čas:</span> {displayFormData.arrivalTime || 'Neuvedeno'}</p>
                      <p className="text-sm"><span className="font-bold">Počet osob:</span> {displayFormData.numPeople}</p>
                      <p className="text-sm"><span className="font-bold">Místo:</span> {displayFormData.location}</p>
                      {displayFormData.customFood && (
                        <p className="text-sm"><span className="font-bold">Vlastní jídlo:</span> {displayFormData.customFood}</p>
                      )}
                    </div>
                  </div>

                  <div className="mb-12">
                    <h3 className="text-xs font-bold uppercase tracking-wider mb-4 pb-2" style={{ color: '#039a41', borderBottom: '1px solid #f1f5f9' }}>Vybrané položky</h3>
                    <div className="space-y-2">
                      {cartItems.map((item: any, idx: number) => (
                        <div key={idx} className="flex justify-between py-2 text-sm" style={{ borderBottom: '1px solid #f8fafc' }}>
                          <span>{idx + 1}. {item.name}</span>
                          <span className="font-bold" style={{ color: '#039a41' }}>{item.quantity ? `${item.quantity}x` : 'Vybráno'}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {displayFormData.note && (
                    <div className="mb-12">
                      <h3 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: '#039a41' }}>Poznámka</h3>
                      <p className="text-sm p-4 rounded-xl italic text-[#475569]" style={{ backgroundColor: '#f8fafc' }}>"{displayFormData.note}"</p>
                    </div>
                  )}

                  <div className="mt-20 pt-8 text-center" style={{ borderTop: '1px solid #f1f5f9' }}>
                    <p className="text-xs text-[#475569]">Děkujeme za vaši poptávku. Brzy se vám ozveme s konkrétní cenovou nabídkou.</p>
                  </div>
                </div>

                <motion.div 
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: "spring", damping: 25, stiffness: 200 }}
                  className="max-w-md w-full text-center bg-white/90 backdrop-blur-sm p-8 md:p-10 rounded-card shadow-lg border border-gray-100"
                >
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring" }}
                    className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/30"
                  >
                    <Check className="w-8 h-8" />
                  </motion.div>
                  <h1 className="text-3xl font-bold text-primary mb-4">Poptávka odeslána!</h1>
                  <p className="text-muted mb-8 text-sm">
                    {emailSent === true 
                      ? "Vaši poptávku jsme přijali a automaticky odeslali na váš e-mail i k nám ke zpracování." 
                      : emailSent === false
                      ? "Vaši poptávku jsme uložili do databáze, ale automatický e-mail se nepodařilo odeslat. Brzy se vám ozveme."
                      : "Vaši poptávku jsme přijali. Brzy se vám ozveme."}
                  </p>
                  
                  <div className="space-y-3">
                    <motion.a 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      href="https://joyful-gumption-0a4d98.netlify.app/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:brightness-95 transition-all flex items-center justify-center gap-2"
                    >
                      <img 
                        src="/logo.png" 
                        alt="Logo" 
                        className="h-5 w-auto brightness-0 invert" 
                        referrerPolicy="no-referrer"
                      />
                      Zpět na hlavní stránku Catering Voznica
                    </motion.a>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <motion.a 
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        href="https://www.facebook.com/catering.voznica"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-3 bg-[#1877F2] text-white rounded-xl font-bold hover:brightness-95 transition-all flex items-center justify-center gap-2 text-sm"
                      >
                        <Facebook className="w-4 h-4" />
                        Facebook
                      </motion.a>

                      <motion.a 
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        href="https://www.instagram.com/catering_voznica/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-3 bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white rounded-xl font-bold hover:brightness-95 transition-all flex items-center justify-center gap-2 text-sm"
                      >
                        <Instagram className="w-4 h-4" />
                        Instagram
                      </motion.a>
                    </div>

                    <motion.button 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        window.location.reload();
                      }}
                      className="w-full py-3 text-muted font-bold hover:text-primary transition-all text-sm"
                    >
                      Zpět na začátek
                    </motion.button>
                  </div>
                </motion.div>
              </motion.div>
            ) : step === 'menu' ? (
            <motion.div 
              key="menu"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-12"
            >
              {/* Menu Categories */}
              <div className="space-y-12">
                <div className="mb-12">
                  <div className="flex justify-between items-start">
                    <motion.div
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                    >
                      <h1 className="text-3xl font-bold text-ink mb-2">Nezávazná poptávka</h1>
                      <p className="text-muted text-sm">Vyberte si z naší nabídky a sestavte si svou poptávku.</p>
                      
                      <div className="flex items-center gap-2 mt-6 bg-primary/10 p-1 rounded-lg w-fit">
                        <button 
                          onClick={() => setViewMode('grid')}
                          className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-bold transition-all ${viewMode === 'grid' ? 'bg-primary text-white shadow-md' : 'text-primary hover:bg-primary/5'}`}
                        >
                          <LayoutGrid className="w-4 h-4" />
                          Dlaždice
                        </button>
                        <button 
                          onClick={() => setViewMode('list')}
                          className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-bold transition-all ${viewMode === 'list' ? 'bg-primary text-white shadow-md' : 'text-primary hover:bg-primary/5'}`}
                        >
                          <List className="w-4 h-4" />
                          Seznam
                        </button>
                      </div>
                    </motion.div>
                    <div className="flex gap-2">
                      {logoClicks >= 5 && (
                        <>
                          {user?.email === 'voznicad@gmail.com' && (
                            <button 
                              onClick={handleTestOrder}
                              className="px-4 py-2 bg-red-500 text-white rounded-lg text-xs font-bold hover:bg-red-600 transition-all shadow-lg"
                            >
                              Zkušební objednávka
                            </button>
                          )}
                          {!user ? (
                            <button 
                              onClick={handleLogin}
                              className="px-4 py-2 bg-primary/10 text-primary rounded-lg text-xs font-bold hover:bg-primary hover:text-white transition-all"
                            >
                              Přihlásit se (Admin)
                            </button>
                          ) : (
                            <button 
                              onClick={handleLogout}
                              className="px-4 py-2 bg-primary/10 text-primary rounded-lg text-xs font-bold hover:bg-primary hover:text-white transition-all"
                            >
                              Odhlásit ({user.email})
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
                {CATEGORIES.map((category, catIndex) => (
                  <motion.section 
                    key={category} 
                    id={category.toLowerCase().replace(/\s+/g, '-')}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ delay: catIndex * 0.1 }}
                  >
                    <h2 className="text-xl md:text-2xl font-bold text-white bg-primary px-6 py-3 rounded-lg mb-8 uppercase tracking-tight inline-block shadow-md">
                      {category}
                    </h2>
                    <motion.div 
                      layout
                      className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" : "flex flex-col gap-3"}
                    >
                      {MENU_DATA.filter(item => item.category === category).map(item => (
                        <motion.div 
                          layout
                          key={item.id}
                          whileHover={{ y: -4, boxShadow: "0 12px 30px -10px rgba(3, 154, 65, 0.2)" }}
                          className={`group bg-white rounded-card border-2 transition-all flex ${selectedItems[item.id] ? 'border-primary bg-primary/5' : 'border-primary/10 hover:border-primary/30'} ${viewMode === 'grid' ? 'flex-col p-5 justify-between' : 'flex-row items-center justify-between p-4 gap-4'}`}
                        >
                          <div className={viewMode === 'list' ? 'flex-1' : ''}>
                            <h3 className={`${viewMode === 'grid' ? 'text-lg' : 'text-base'} font-bold text-ink mb-1 leading-tight`}>{item.name}</h3>
                            {item.allergens && (
                              <p className="text-xs text-muted font-medium">
                                Alergeny: {item.allergens}
                              </p>
                            )}
                          </div>
                          
                          <div className={`${viewMode === 'grid' ? 'mt-6' : ''} flex items-center justify-between ${viewMode === 'list' ? 'shrink-0' : ''}`}>
                            {selectedItems[item.id] ? (
                              <motion.button 
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleRemoveItem(item.id)}
                                className={`${viewMode === 'grid' ? 'w-full' : 'px-4'} py-2.5 bg-primary text-white rounded-lg font-bold text-sm hover:bg-primary-hover transition-all flex items-center justify-center gap-2`}
                              >
                                <Check className="w-4 h-4" />
                                {viewMode === 'grid' ? 'Vybráno (Odebrat)' : 'Vybráno'}
                              </motion.button>
                            ) : (
                              <motion.button 
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleAddItem(item.id)}
                                className={`${viewMode === 'grid' ? 'w-full' : 'px-4'} py-2.5 bg-primary/5 border border-primary/20 text-primary rounded-lg font-bold text-sm hover:bg-primary hover:text-white transition-all flex items-center justify-center gap-2`}
                              >
                                <Plus className="w-4 h-4" />
                                {viewMode === 'grid' ? 'Přidat do výběru' : 'Přidat'}
                              </motion.button>
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>
                  </motion.section>
                ))}
              </div>

              {/* Floating Cart */}
              {totalItemsCount > 0 && (
                <motion.div 
                  initial={{ y: 100, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 100, opacity: 0 }}
                  className="fixed bottom-6 left-6 right-6 z-40"
                >
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setStep('form')}
                    className="w-full max-w-md mx-auto bg-primary text-white py-4 rounded-card font-bold shadow-2xl flex items-center justify-center gap-3 hover:bg-primary-hover transition-all"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    Pokračovat k poptávce ({totalItemsCount})
                  </motion.button>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div 
              key="form"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-4xl mx-auto"
            >
              <button 
                onClick={() => setStep('menu')}
                className="mb-8 flex items-center gap-2 text-sm font-bold text-primary hover:text-primary-hover transition-colors"
              >
                <ChevronRight className="w-4 h-4 rotate-180" />
                Zpět k výběru jídel
              </button>

              <div className="bg-white rounded-card border-2 border-primary/20 overflow-hidden shadow-lg">
                <div className="p-8 md:p-10 border-b border-primary/10 bg-primary/5">
                  <h1 className="text-3xl font-bold text-primary mb-2">Poptávkový formulář</h1>
                  <p className="text-primary/70 text-sm font-medium">Vyplňte prosím podrobnosti o vaší akci a my vám připravíme nabídku.</p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 md:p-10 space-y-8">
                  {/* Selected Items Summary in Form */}
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-primary/5 rounded-card p-6 border-2 border-primary/20"
                  >
                    <h3 className="font-bold text-primary mb-4 flex items-center gap-2 text-sm uppercase tracking-wider">
                      <ShoppingCart className="w-4 h-4 text-primary" />
                      Váš výběr ({totalItemsCount} položek)
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                      {cartItems.map(item => (
                        <div key={item.id} className="flex justify-between text-sm py-1 border-b border-primary/5 last:border-0">
                          <span className="text-ink truncate pr-4">{item.name}</span>
                          <Check className="w-4 h-4 text-primary shrink-0" />
                        </div>
                      ))}
                    </div>
                  </motion.div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <motion.div 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                      className="space-y-2"
                    >
                      <label className="text-sm font-bold text-ink ml-1">Jméno</label>
                      <input 
                        required
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleFormChange}
                        placeholder="Jan"
                        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none text-sm"
                      />
                    </motion.div>
                    <motion.div 
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 }}
                      className="space-y-2"
                    >
                      <label className="text-sm font-bold text-ink ml-1">Příjmení</label>
                      <input 
                        required
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleFormChange}
                        placeholder="Novák"
                        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none text-sm"
                      />
                    </motion.div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-ink ml-1">E-mail</label>
                      <input 
                        required
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleFormChange}
                        placeholder="jan.novak@email.cz"
                        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-ink ml-1">Telefon</label>
                      <input 
                        required
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleFormChange}
                        placeholder="+420 123 456 789"
                        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-ink ml-1">Typ akce</label>
                      <select 
                        name="eventType"
                        value={formData.eventType}
                        onChange={handleFormChange}
                        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none appearance-none text-sm"
                      >
                        <option value="Svatební">Svatební</option>
                        <option value="Firemní">Firemní</option>
                        <option value="Rodinná oslava">Rodinná oslava</option>
                        <option value="Raut">Raut</option>
                        <option value="Jiné">Jiné</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-ink ml-1">Datum konání</label>
                      <input 
                        required
                        type="date"
                        name="eventDate"
                        value={formData.eventDate}
                        onChange={handleFormChange}
                        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-ink ml-1">Čas příjezdu</label>
                      <input 
                        type="time"
                        name="arrivalTime"
                        value={formData.arrivalTime}
                        onChange={handleFormChange}
                        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-ink ml-1">Počet osob</label>
                      <input 
                        required
                        type="number"
                        name="numPeople"
                        value={formData.numPeople}
                        onChange={handleFormChange}
                        placeholder="např. 60"
                        min="1"
                        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-ink ml-1">Místo konání</label>
                    <input 
                      required
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleFormChange}
                      placeholder="Adresa nebo název místa"
                      className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none text-sm"
                    />
                  </div>

                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="relative flex items-center h-5">
                      <input
                        id="includeInventory"
                        name="includeInventory"
                        type="checkbox"
                        checked={formData.includeInventory}
                        onChange={handleFormChange}
                        className="w-5 h-5 text-primary border-gray-300 rounded focus:ring-primary/20 cursor-pointer"
                      />
                    </div>
                    <div className="text-sm leading-6">
                      <label htmlFor="includeInventory" className="font-bold text-ink cursor-pointer">
                        Mám zájem o zapůjčení inventáře (talíře, příbory, sklenice atd.)
                      </label>
                      <p className="text-muted text-xs">Zaškrtněte, pokud chcete, abychom zajistili i nádobí.</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-ink ml-1">Vlastní jídlo / Specifické požadavky na menu</label>
                    <textarea 
                      name="customFood"
                      value={formData.customFood}
                      onChange={handleFormChange}
                      rows={3}
                      placeholder="Máte vlastní představu o jídle? Napište nám ji sem."
                      className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none resize-none text-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-ink ml-1">Poznámka</label>
                    <textarea 
                      name="note"
                      value={formData.note}
                      onChange={handleFormChange}
                      rows={4}
                      placeholder="Sem napište detaily – konkrétní jídla, čas výdeje, místo konání apod."
                      className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none resize-none text-sm"
                    />
                  </div>

                  <div className="pt-6">
                    <motion.button 
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-4 bg-primary text-white rounded-card font-bold flex items-center justify-center gap-3 hover:bg-primary-hover shadow-lg shadow-primary/20 transition-all active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Odesílání...
                        </>
                      ) : (
                        <>
                          <Send className="w-5 h-5" />
                          Odeslat poptávku
                        </>
                      )}
                    </motion.button>
                    <p className="text-center text-xs text-muted mt-4">
                      Souhlasím se zpracováním údajů pro účely poptávky.
                    </p>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="py-12 mt-20 border-t-4 border-primary bg-gray-50">
          <div className="container-max flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 flex items-center justify-center">
                <img 
                  src="/logo.png" 
                  alt="Catering Voznica Logo" 
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.parentElement!.innerHTML = '<div class="w-10 h-10 bg-primary text-white rounded-lg flex items-center justify-center"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-utensils-crossed"><path d="m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8"/><path d="M15 15 3.3 3.3a2 2 0 0 0-2.8 2.8L12 17.8V21a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3.2L22 22"/><path d="M13 18l2-2"/><path d="m11 14-1-1"/><path d="m10 9 2.3 2.3a3 3 0 0 1 0 4.2l-1.8 1.8a3 3 0 0 1-4.2 0L4 15"/><path d="m2 13 2 2"/></svg></div>';
                  }}
                />
              </div>
              <div className="text-left">
                <p className="font-bold text-primary">© {new Date().getFullYear()} Catering Voznica</p>
                <p className="text-xs text-muted">Cateringová firma od roku 2017</p>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
}

function PrintView({ data, isLoading, onBack }: { data: any, isLoading: boolean, onBack: () => void }) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-muted font-bold">Načítám data pro tisk...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-center p-8">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <h2 className="text-xl font-bold mb-2">Poptávka nebyla nalezena</h2>
        <button onClick={onBack} className="text-primary font-bold hover:underline">Zpět na hlavní stránku</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 print:p-0">
      <div className="max-w-3xl mx-auto bg-white border p-8 rounded-lg shadow-sm print:border-0 print:shadow-none">
        <div className="flex justify-between items-start mb-8 border-b pb-6">
          <div>
            <h1 className="text-3xl font-bold text-primary mb-1">Catering Voznica</h1>
            <p className="text-muted text-sm">Potvrzení poptávky</p>
          </div>
          <div className="text-right">
            <p className="font-bold">Datum akce: {data.eventDate}</p>
            <p className="text-sm text-muted">Vytvořeno: {data.createdAt?.toDate ? data.createdAt.toDate().toLocaleDateString('cs-CZ') : 'Neuvedeno'}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="text-xs uppercase tracking-wider text-muted font-bold mb-3">Zákazník</h3>
            <p className="font-bold text-lg">{data.firstName} {data.lastName}</p>
            <p>{data.email}</p>
            <p>{data.phone}</p>
          </div>
          <div>
            <h3 className="text-xs uppercase tracking-wider text-muted font-bold mb-3">Detaily akce</h3>
            <p><strong>Typ:</strong> {data.eventType}</p>
            <p><strong>Místo:</strong> {data.location}</p>
            <p><strong>Počet osob:</strong> {data.numPeople}</p>
            <p><strong>Čas:</strong> {data.arrivalTime || 'Neuvedeno'}</p>
            <p><strong>Inventář:</strong> {data.includeInventory ? 'ANO' : 'NE'}</p>
            {data.customFood && <p><strong>Vlastní jídlo:</strong> {data.customFood}</p>}
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-xs uppercase tracking-wider text-muted font-bold mb-3">Vybrané položky</h3>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b">
                <th className="py-2 font-bold">Položka</th>
                <th className="py-2 text-right font-bold">Množství</th>
              </tr>
            </thead>
            <tbody>
              {data.items?.map((item: any, idx: number) => (
                <tr key={idx} className="border-b border-gray-50">
                  <td className="py-3">{item.name}</td>
                  <td className="py-3 text-right">{item.quantity}x</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {data.note && (
          <div className="mb-8">
            <h3 className="text-xs uppercase tracking-wider text-muted font-bold mb-3">Poznámka</h3>
            <p className="bg-gray-50 p-4 rounded-lg italic text-gray-700">{data.note}</p>
          </div>
        )}

        <div className="mt-12 pt-8 border-t text-center text-sm text-muted">
          <p>Děkujeme za vaši poptávku. Brzy se vám ozveme.</p>
          <p className="mt-2">www.catering-voznica.cz</p>
        </div>
        
        <div className="mt-8 flex justify-center print:hidden">
          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all shadow-lg"
          >
            <Download className="w-5 h-5" />
            Vytisknout
          </button>
          <button 
            onClick={onBack}
            className="ml-4 px-6 py-3 bg-gray-100 text-muted rounded-xl font-bold hover:bg-gray-200 transition-all"
          >
            Zpět na menu
          </button>
        </div>
      </div>
    </div>
  );
}
