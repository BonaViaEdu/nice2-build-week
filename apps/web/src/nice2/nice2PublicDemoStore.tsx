import { createContext, type Dispatch, type ReactNode, useCallback, useContext, useEffect, useReducer, useState } from "react";
import {
  createInitialPublicDemoState,
  PUBLIC_DEMO_STORAGE_KEY,
  publicDemoReducer,
  restorePublicDemoStateWithStatus,
  type PublicDemoAction,
  type PublicDemoState,
} from "./nice2PublicClientState";

type PublicDemoStoreValue = {
  state: PublicDemoState;
  dispatch: Dispatch<PublicDemoAction>;
  toast: { message: string; canUndo: boolean } | null;
  dismissToast: () => void;
};

const PublicDemoStoreContext = createContext<PublicDemoStoreValue | null>(null);

function restoreInitialState() {
  if (typeof window === "undefined") return { state: createInitialPublicDemoState(), status: "fresh" as const };
  return restorePublicDemoStateWithStatus(window.localStorage.getItem(PUBLIC_DEMO_STORAGE_KEY));
}

function actionMessage(action: PublicDemoAction) {
  if (action.type === "scenario/commit") return "Plan committed across Home, Workshop and Journal Room.";
  if (action.type === "delegation/create") return "Bounded task created in this browser.";
  if (action.type === "delegation/runReplay") return "Validated replay is ready for your review.";
  if (action.type === "candidate/review") return "Review saved. Snapshot and activity were updated.";
  if (action.type === "outcome/save") return "Reality was recorded. Nothing changed who you are without your review.";
  if (action.type === "lifeThread/setStatus") return "Life Thread focus updated.";
  if (action.type === "demo/undo") return "Last change undone.";
  if (action.type === "demo/reset") return "Public demo restored to its baseline.";
  return "Change saved in this browser.";
}

export function PublicDemoStoreProvider({ children }: { children: ReactNode }) {
  const [restored] = useState(restoreInitialState);
  const [state, baseDispatch] = useReducer(publicDemoReducer, restored.state);
  const [toast, setToast] = useState<PublicDemoStoreValue["toast"]>(() => restored.status === "migrated"
    ? { message: "Your saved demo was updated to the latest format.", canUndo: false }
    : restored.status === "recovered" ? { message: "Saved demo data was damaged, so the public baseline was safely restored.", canUndo: false } : null);

  const dispatch = useCallback<Dispatch<PublicDemoAction>>((action) => {
    baseDispatch(action);
    setToast({ message: actionMessage(action), canUndo: action.type !== "demo/reset" && action.type !== "demo/undo" });
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(PUBLIC_DEMO_STORAGE_KEY, JSON.stringify(state));
    } catch {
      setToast({ message: "This browser could not save the demo. Your current view is still available.", canUndo: false });
    }
  }, [state]);

  return <PublicDemoStoreContext.Provider value={{ state, dispatch, toast, dismissToast: () => setToast(null) }}>{children}</PublicDemoStoreContext.Provider>;
}

export function usePublicDemoStore() {
  const value = useContext(PublicDemoStoreContext);
  if (!value) throw new Error("usePublicDemoStore must be used inside PublicDemoStoreProvider");
  return value;
}
