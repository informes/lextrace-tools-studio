import React, { memo, useMemo, useState } from 'react';
import * as Ariakit from '@ariakit/react';
import { MoreHorizontal, ChevronRight } from 'lucide-react';
import { cn } from '~/utils';

export type ContextDestination = 'main' | 'rag' | 'reserve' | 'excluded';

export type ContextDestinationChange = {
  messageId: string;
  destination: ContextDestination;
  comment?: string;
  excludeLinkedResponse?: boolean;
};

type MessageMoreMenuProps = {
  messageId: string;
  isCreatedByUser: boolean;
  model?: string | null;
  endpoint?: string | null;
  createdAt?: string | null;
  tokenCount?: number | null;
  onApplyDestination: (change: ContextDestinationChange) => void;
};

const destinations: Array<{
  value: ContextDestination;
  label: string;
  help: string;
  color: string;
}> = [
  {
    value: 'main',
    label: 'Main Context',
    help: 'Permanece visible y participa habitualmente en el contexto principal enviado al modelo.',
    color: 'bg-[#a9c7f5]',
  },
  {
    value: 'rag',
    label: 'RAG',
    help: 'Sale del contexto principal y queda disponible para recuperación semántica automática.',
    color: 'bg-[#b9d9b1]',
  },
  {
    value: 'reserve',
    label: 'Reserva',
    help: 'Sale del contexto habitual y queda disponible para un uso transaccional explícito.',
    color: 'bg-[#ead7a5]',
  },
  {
    value: 'excluded',
    label: 'Excluir',
    help: 'Se conserva por trazabilidad, pero deja de participar en el uso cognitivo normal.',
    color: 'bg-[#d9b2b2]',
  },
];

function MetaRow({ label, value }: { label: string; value?: string | number | null }) {
  if (value == null || value === '') return null;
  return (
    <div className="grid grid-cols-[auto,1fr] gap-3 px-2 py-1.5 text-xs">
      <span className="text-text-secondary">{label}</span>
      <span className="break-all text-right text-text-primary">{value}</span>
    </div>
  );
}

function MessageMoreMenu({
  messageId,
  isCreatedByUser,
  model,
  endpoint,
  createdAt,
  tokenCount,
  onApplyDestination,
}: MessageMoreMenuProps) {
  const menuStore = Ariakit.useMenuStore({ focusLoop: true, placement: 'bottom-start' });
  const [view, setView] = useState<'root' | 'destination' | 'metadata'>('root');
  const [selected, setSelected] = useState<ContextDestination | null>(null);
  const [comment, setComment] = useState('');
  const [excludeLinkedResponse, setExcludeLinkedResponse] = useState(false);
  const [hoveredHelp, setHoveredHelp] = useState<string | null>(null);

  const selectedDefinition = useMemo(
    () => destinations.find((item) => item.value === selected),
    [selected],
  );

  const closeAndReset = () => {
    menuStore.hide();
    setView('root');
    setSelected(null);
    setComment('');
    setExcludeLinkedResponse(false);
    setHoveredHelp(null);
  };

  const applyDestination = () => {
    if (!selected) return;
    onApplyDestination({
      messageId,
      destination: selected,
      comment: comment.trim() || undefined,
      excludeLinkedResponse:
        selected === 'excluded' && isCreatedByUser ? excludeLinkedResponse : undefined,
    });
    closeAndReset();
  };

  return (
    <Ariakit.MenuProvider store={menuStore}>
      <Ariakit.MenuButton
        className="hover-button rounded-lg p-1.5 text-text-secondary-alt opacity-0 hover:bg-surface-hover hover:text-text-primary group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2"
        aria-label="Más acciones y metadatos"
        title="Más acciones y metadatos"
      >
        <MoreHorizontal size={19} aria-hidden="true" />
      </Ariakit.MenuButton>

      <Ariakit.Menu
        portal
        unmountOnHide
        className="relative z-50 flex min-w-[278px] flex-col rounded-xl border border-border-light bg-surface-secondary p-2 shadow-lg"
      >
        {view === 'root' && (
          <>
            <div className="px-2 py-1.5 text-xs font-medium text-text-secondary">
              Destino de Contexto
            </div>
            {destinations.map((item) => (
              <Ariakit.MenuItem
                key={item.value}
                hideOnClick={false}
                aria-describedby={hoveredHelp === item.help ? 'lt-context-help' : undefined}
                onMouseEnter={() => setHoveredHelp(item.help)}
                onMouseLeave={() => setHoveredHelp(null)}
                onFocus={() => setHoveredHelp(item.help)}
                onBlur={() => setHoveredHelp(null)}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  setSelected(item.value);
                  setView('destination');
                }}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm text-text-primary outline-none hover:bg-surface-hover data-[active-item]:bg-surface-hover"
              >
                <span className={cn('h-[11px] w-[11px] rounded-[2px]', item.color)} />
                <span>{item.label}</span>
                <ChevronRight className="ml-auto h-4 w-4 text-text-secondary" aria-hidden="true" />
              </Ariakit.MenuItem>
            ))}
            {hoveredHelp && (
              <div
                id="lt-context-help"
                role="tooltip"
                className="absolute left-[calc(100%+0.5rem)] top-0 z-50 w-[310px] rounded-lg border border-border-light bg-surface-primary px-3 py-2 text-xs leading-5 text-text-secondary shadow-lg"
              >
                {hoveredHelp}
              </div>
            )}
            <div className="my-1 border-t border-border-light" />
            <Ariakit.MenuItem
              hideOnClick={false}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setView('metadata');
              }}
              className="flex cursor-pointer items-center rounded-lg px-2 py-2 text-sm text-text-primary outline-none hover:bg-surface-hover data-[active-item]:bg-surface-hover"
            >
              Metadatos
              <ChevronRight className="ml-auto h-4 w-4 text-text-secondary" aria-hidden="true" />
            </Ariakit.MenuItem>
          </>
        )}

        {view === 'destination' && selectedDefinition && (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setView('root')}
              className="px-2 py-1 text-xs text-text-secondary hover:text-text-primary"
            >
              ‹ Destino de Contexto
            </button>
            <div className="flex items-center gap-2 px-2 text-sm font-medium text-text-primary">
              <span
                className={cn('h-[11px] w-[11px] rounded-[2px]', selectedDefinition.color)}
              />
              {selectedDefinition.label}
            </div>
            <p className="px-2 text-xs leading-5 text-text-secondary">
              {selectedDefinition.help}
            </p>
            <textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="Comentario curatorial opcional"
              className="min-h-[68px] w-full resize-y rounded-lg border border-border-light bg-surface-primary px-3 py-2 text-sm text-text-primary outline-none focus:border-border-medium"
            />
            {selected === 'excluded' && isCreatedByUser && (
              <label className="flex items-start gap-2 rounded-lg bg-surface-primary px-3 py-2 text-xs text-text-secondary">
                <input
                  type="checkbox"
                  checked={excludeLinkedResponse}
                  onChange={(event) => setExcludeLinkedResponse(event.target.checked)}
                  className="mt-0.5"
                />
                Excluir también la respuesta asociada
              </label>
            )}
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setView('root')}
                className="rounded-lg px-3 py-2 text-xs text-text-secondary hover:bg-surface-hover"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={applyDestination}
                className="rounded-lg bg-surface-active px-3 py-2 text-xs text-text-primary hover:bg-surface-hover"
              >
                Aplicar
              </button>
            </div>
          </div>
        )}

        {view === 'metadata' && (
          <div>
            <button
              type="button"
              onClick={() => setView('root')}
              className="px-2 py-1 text-xs text-text-secondary hover:text-text-primary"
            >
              ‹ Más acciones
            </button>
            <div className="px-2 py-1.5 text-xs font-medium text-text-secondary">Metadatos</div>
            <MetaRow label="messageId" value={messageId} />
            {!isCreatedByUser && <MetaRow label="Modelo" value={model} />}
            <MetaRow label="Endpoint" value={endpoint} />
            <MetaRow label="Fecha" value={createdAt} />
            <MetaRow label="Tokens" value={tokenCount} />
          </div>
        )}
      </Ariakit.Menu>
    </Ariakit.MenuProvider>
  );
}

export default memo(MessageMoreMenu);
