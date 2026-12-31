import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Sparkles } from 'lucide-react';
import { INVITATION_CONFIG } from '../config/invitationData';
import type {
  AfterPlanCategory,
  AfterPlanSelection,
  FoodOptionId,
} from '../types/invitation';

interface Step4AfterPlanProps {
  onConfirmPlan: (selection: AfterPlanSelection) => void;
}

/**
 * Paso 4: Plan post-cine.
 * - Opciones principales: "Ir a comer algo rico" o "Beber algo y bailar".
 * - Si elige comer: muestra Hamburguesa, Arroz chino, Pasticho, Sushi, Pollo, Shawarma o campo libre.
 */
export function Step4AfterPlan({ onConfirmPlan }: Step4AfterPlanProps) {
  const [category, setCategory] = useState<AfterPlanCategory | null>(null);
  const [foodOption, setFoodOption] = useState<FoodOptionId | null>(null);
  const [customFoodText, setCustomFoodText] = useState('');
  const [extraNote, setExtraNote] = useState('');

  const canSubmit =
    category === 'beber_bailar' ||
    (category === 'comer' &&
      foodOption !== null &&
      (foodOption !== 'otro' || customFoodText.trim().length > 0));

  const handleSubmit = () => {
    if (!canSubmit || !category) return;

    const categoryObj = INVITATION_CONFIG.afterPlan.categories.find(
      (c) => c.id === category,
    );
    const foodObj = INVITATION_CONFIG.afterPlan.foodOptions.find(
      (f) => f.id === foodOption,
    );

    const selection: AfterPlanSelection = {
      category,
      categoryLabel: categoryObj?.title ?? category,
      ...(category === 'comer' && foodOption
        ? {
            foodOption,
            foodLabel:
              foodOption === 'otro' ? customFoodText.trim() : foodObj?.label ?? foodOption,
            customFoodText: foodOption === 'otro' ? customFoodText.trim() : undefined,
          }
        : {}),
      extraNote: extraNote.trim() || undefined,
    };

    onConfirmPlan(selection);
  };

  return (
    <motion.section
      key="step-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.45 }}
      className="flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 py-16"
    >
      <div className="glass-card w-full max-w-sm rounded-3xl px-6 py-7">
        <div className="text-center">
          <p className="text-xs font-medium text-slate-soft">
            {INVITATION_CONFIG.afterPlan.eyebrow}
          </p>
          <h2 className="mt-1.5 font-serif text-4xl font-semibold text-charcoal">
            {INVITATION_CONFIG.afterPlan.headline}
          </h2>
          <p className="mt-2 text-sm text-muted leading-relaxed">
            {INVITATION_CONFIG.afterPlan.subtitle}
          </p>
        </div>

        {/* Selección de categoría principal */}
        <div className="mt-6 grid grid-cols-1 gap-3">
          {INVITATION_CONFIG.afterPlan.categories.map((item) => {
            const isSelected = category === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setCategory(item.id);
                  if (item.id === 'beber_bailar') {
                    setFoodOption(null);
                  }
                }}
                className={`relative flex w-full cursor-pointer items-center gap-3.5 rounded-2xl border p-4 text-left transition ${
                  isSelected
                    ? 'border-sage bg-sage-light/70 shadow-xs'
                    : 'border-sand bg-white/85 hover:bg-cream/60'
                }`}
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ivory text-xl shadow-2xs">
                  {item.emoji}
                </span>
                <div className="flex-1 pr-5">
                  <p className="text-sm font-semibold text-charcoal">{item.title}</p>
                  <p className="mt-0.5 text-xs text-muted leading-snug">
                    {item.description}
                  </p>
                </div>
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                    isSelected
                      ? 'border-sage bg-sage text-white'
                      : 'border-champagne/60 bg-ivory'
                  }`}
                >
                  {isSelected && <Check className="h-3 w-3" />}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Sub-opciones si elige "Ir a comer" */}
        <AnimatePresence>
          {category === 'comer' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.35 }}
              className="overflow-hidden"
            >
              <div className="mt-5 pt-5 border-t border-sand/80">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">
                  ¿Qué te provoca comer?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {INVITATION_CONFIG.afterPlan.foodOptions.map((food) => {
                    const active = foodOption === food.id;
                    const isFullWidth = food.id === 'otro';
                    return (
                      <button
                        key={food.id}
                        type="button"
                        onClick={() => setFoodOption(food.id)}
                        className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition active:scale-95 ${
                          isFullWidth ? 'col-span-2' : ''
                        } ${
                          active
                            ? 'border-sage bg-sage text-white shadow-xs'
                            : 'border-sand bg-white/90 text-charcoal hover:bg-cream/60'
                        }`}
                      >
                        <span>{food.emoji}</span>
                        <span>{food.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Campo libre cuando selecciona "Otra cosa..." */}
                <AnimatePresence>
                  {foodOption === 'otro' && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="mt-3"
                    >
                      <input
                        type="text"
                        value={customFoodText}
                        onChange={(e) => setCustomFoodText(e.target.value)}
                        placeholder="Escribe qué te provoca comer..."
                        maxLength={80}
                        className="w-full rounded-xl border border-sage/50 bg-white px-3.5 py-2.5 text-sm text-charcoal placeholder:text-muted/60 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/20"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Nota opcional discreta */}
        <AnimatePresence>
          {category && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-4"
            >
              <label className="block text-[11px] font-medium text-muted mb-1.5">
                ¿Algún lugar o detalle especial? (opcional)
              </label>
              <input
                type="text"
                value={extraNote}
                onChange={(e) => setExtraNote(e.target.value)}
                placeholder={
                  category === 'beber_bailar'
                    ? 'Ej. algún sitio o cóctel favorito...'
                    : 'Ej. tu restaurante favorito...'
                }
                maxLength={120}
                className="w-full rounded-xl border border-sand bg-ivory/80 px-3.5 py-2.5 text-xs text-charcoal placeholder:text-muted/60 focus:border-sage/60 focus:outline-none"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Botón final */}
        <motion.button
          type="button"
          whileTap={canSubmit ? { scale: 0.97 } : undefined}
          disabled={!canSubmit}
          onClick={handleSubmit}
          className={`mt-6 flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-sm font-semibold transition ${
            canSubmit
              ? 'cursor-pointer bg-sage text-white shadow-[0_10px_24px_-8px_rgba(107,142,120,0.7)] hover:bg-sage-dark'
              : 'cursor-not-allowed bg-sand/70 text-muted/60'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          <span>Confirmar mi plan</span>
        </motion.button>
      </div>
    </motion.section>
  );
}
