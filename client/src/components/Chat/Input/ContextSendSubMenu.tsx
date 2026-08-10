import React from 'react';
import * as Ariakit from '@ariakit/react';
import { ChevronRight, Database } from 'lucide-react';
import { cn } from '~/utils';

export type NextPromptContextMode = 'main' | 'main_plus_reserve' | 'reserve_only';

type ContextSendSubMenuProps = React.HTMLAttributes<HTMLButtonElement> & {
  mode: NextPromptContextMode;
  onModeChange: (mode: NextPromptContextMode) => void;
};

const modes: Array<{
  value: NextPromptContextMode;
  label: string;
  help: string;
  color: string;
}> = [
  {
    value: 'main',
    label: 'Main Context',
    help: 'Usa solamente el contexto principal habitual. Es el modo predeterminado.',
    color: 'bg-[#a9c7f5]',
  },
  {
    value: 'main_plus_reserve',
    label: 'Main + Reserva',
    help: 'Usa el contexto principal más los bloques clasificados como Reserva, solo en el próximo envío.',
    color: 'bg-[#ead7a5]',
  },
  {
    value: 'reserve_only',
    label: 'Solo Reserva',
    help: 'Usa únicamente los bloques clasificados como Reserva, solo en el próximo envío.',
    color: 'bg-[#e3c97f]',
  },
];

const ContextSendSubMenu = React.forwardRef<HTMLButtonElement, ContextSendSubMenuProps>(
  ({ mode, onModeChange, className, ...props }, ref) => {
    const menuStore = Ariakit.useMenuStore({
      focusLoop: true,
      showTimeout: 100,
      placement: 'right',
    });

    const activeMode = modes.find((item) => item.value === mode) ?? modes[0];
    const hasReserve = mode !== 'main';

    return (
      <Ariakit.MenuProvider store={menuStore}>
        <Ariakit.MenuButton
          ref={ref}
          {...props}
          onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
            event.preventDefault();
            event.stopPropagation();
            menuStore.toggle();
          }}
          onMouseEnter={() => menuStore.show()}
          className={cn(
            'flex w-full cursor-pointer items-center justify-between rounded-lg p-2 hover:bg-surface-hover',
            className,
          )}
          aria-label={`Contexto de envío: ${activeMode.label}`}
        >
          <div className="flex items-center gap-2">
            <span className="relative inline-flex">
              <Database className="icon-md" aria-hidden="true" />
              {hasReserve && (
                <span
                  className={cn(
                    'absolute -right-1 -top-1 h-2 w-2 rounded-[2px]',
                    mode === 'reserve_only' ? 'bg-[#e3c97f]' : 'bg-[#ead7a5]',
                  )}
                  title={`Modo temporal: ${activeMode.label}`}
                />
              )}
            </span>
            <span>Contexto de envío</span>
          </div>
          <ChevronRight className="h-3 w-3 text-text-secondary" aria-hidden="true" />
        </Ariakit.MenuButton>

        <Ariakit.Menu
          portal
          unmountOnHide
          className={cn(
            'animate-popover-left z-40 ml-3 flex min-w-[270px] flex-col rounded-xl',
            'border border-border-light bg-surface-secondary p-2 shadow-lg',
          )}
        >
          <div className="px-2 py-1.5 text-xs font-medium text-text-secondary">
            Contexto de envío
          </div>

          {modes.map((item) => (
            <Ariakit.MenuItem
              key={item.value}
              hideOnClick
              title={item.help}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onModeChange(item.value);
                menuStore.hide();
              }}
              className={cn(
                'mb-1 flex cursor-pointer items-center gap-2 rounded-lg px-2 py-2',
                'bg-surface-secondary text-text-primary outline-none transition-colors',
                'hover:bg-surface-hover data-[active-item]:bg-surface-hover',
                mode === item.value && 'bg-surface-active',
              )}
            >
              <span className={cn('h-[11px] w-[11px] rounded-[2px]', item.color)} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm">{item.label}</span>
                <span className="text-xs leading-4 text-text-secondary">{item.help}</span>
              </span>
              <Ariakit.MenuItemCheck checked={mode === item.value} />
            </Ariakit.MenuItem>
          ))}
        </Ariakit.Menu>
      </Ariakit.MenuProvider>
    );
  },
);

ContextSendSubMenu.displayName = 'ContextSendSubMenu';

export default React.memo(ContextSendSubMenu);
