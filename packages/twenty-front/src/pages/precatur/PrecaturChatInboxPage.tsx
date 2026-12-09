import { currentWorkspaceMemberState } from '@/auth/states/currentWorkspaceMemberState';
import { currentWorkspaceMembersState } from '@/auth/states/currentWorkspaceMembersState';
import { PrecaturChatInboxList } from '@/precatur-chat/components/PrecaturChatInboxList';
import { PrecaturChatThread } from '@/precatur-chat/components/PrecaturChatThread';
import { useIsPrecaturChatDirectEnabled } from '@/precatur-chat/hooks/useIsPrecaturChatDirectEnabled';
import { useIsPrecaturChatEnabled } from '@/precatur-chat/hooks/useIsPrecaturChatEnabled';
import { usePrecaturChatInbox } from '@/precatur-chat/hooks/usePrecaturChatInbox';
import { type PrecaturChatInboxThread } from '@/precatur-chat/types/PrecaturChatInboxThread';
import {
  getPrecaturChatDirectOtherMemberId,
  getPrecaturChatDirectThreadTarget,
} from '@/precatur-chat/utils/getPrecaturChatDirectThread';
import { getPrecaturChatInboxThreadTitle } from '@/precatur-chat/utils/getPrecaturChatInboxThreadTitle';
import { getPrecaturChatMemberName } from '@/precatur-chat/utils/getPrecaturChatMemberName';
import { getPrecaturChatThreadKey } from '@/precatur-chat/utils/getPrecaturChatThreadKey';
import { type PartialWorkspaceMember } from '@/settings/roles/types/RoleWithPartialMembers';
import { PageCardHeader } from '@/ui/layout/page/components/PageCardHeader';
import { PageCardLayout } from '@/ui/layout/page/components/PageCardLayout';
import { PageTitle } from '@/ui/utilities/page-title/components/PageTitle';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { styled } from '@linaria/react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AppPath } from 'twenty-shared/types';
import { getAppPath, isDefined } from 'twenty-shared/utils';
import { Avatar } from 'twenty-ui/data-display';
import {
  IconExternalLink,
  IconMessageCircle,
  IconPlus,
  IconSearch,
} from 'twenty-ui/icon';
import { themeCssVariables } from 'twenty-ui/theme-constants';

const SELECTED_THREAD_SEARCH_PARAM = 'conversa';
// Conversa direta nova (sem mensagem ainda): com quem
const DIRECT_WITH_SEARCH_PARAM = 'com';

const StyledBody = styled.div`
  display: flex;
  flex: 1;
  min-height: 0;
  width: 100%;
`;

const StyledSidebar = styled.div`
  border-right: 1px solid ${themeCssVariables.border.color.light};
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  min-height: 0;
  width: 340px;
`;

const StyledSidebarTop = styled.div`
  border-bottom: 1px solid ${themeCssVariables.border.color.light};
  display: flex;
  flex-direction: column;
  gap: ${themeCssVariables.spacing[2]};
  padding: ${themeCssVariables.spacing[3]};
`;

const StyledSearch = styled.label`
  align-items: center;
  background: ${themeCssVariables.background.transparent.lighter};
  border: 1px solid ${themeCssVariables.border.color.medium};
  border-radius: ${themeCssVariables.border.radius.md};
  color: ${themeCssVariables.font.color.tertiary};
  display: flex;
  gap: ${themeCssVariables.spacing[2]};
  padding: ${themeCssVariables.spacing[1]} ${themeCssVariables.spacing[2]};
`;

const StyledSearchInput = styled.input`
  background: none;
  border: none;
  color: ${themeCssVariables.font.color.primary};
  flex: 1;
  font-family: inherit;
  font-size: ${themeCssVariables.font.size.md};
  outline: none;
`;

const StyledFilters = styled.div`
  display: flex;
  gap: ${themeCssVariables.spacing[1]};
`;

const StyledFilter = styled.button<{ isActive: boolean }>`
  background: ${({ isActive }) =>
    isActive ? themeCssVariables.background.transparent.medium : 'none'};
  border: none;
  border-radius: ${themeCssVariables.border.radius.sm};
  color: ${({ isActive }) =>
    isActive
      ? themeCssVariables.font.color.primary
      : themeCssVariables.font.color.tertiary};
  cursor: pointer;
  font-family: inherit;
  font-size: ${themeCssVariables.font.size.sm};
  padding: ${themeCssVariables.spacing[1]} ${themeCssVariables.spacing[2]};
`;

const StyledList = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
`;

const StyledConversation = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
`;

const StyledConversationHeader = styled.div`
  align-items: center;
  border-bottom: 1px solid ${themeCssVariables.border.color.light};
  display: flex;
  gap: ${themeCssVariables.spacing[3]};
  justify-content: space-between;
  padding: ${themeCssVariables.spacing[3]} ${themeCssVariables.spacing[4]};
`;

const StyledConversationTitle = styled.div`
  color: ${themeCssVariables.font.color.primary};
  font-size: ${themeCssVariables.font.size.lg};
  font-weight: ${themeCssVariables.font.weight.semiBold};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const StyledRecordLink = styled(Link)`
  align-items: center;
  color: ${themeCssVariables.color.blue};
  display: flex;
  flex-shrink: 0;
  font-size: ${themeCssVariables.font.size.sm};
  gap: ${themeCssVariables.spacing[1]};
  text-decoration: none;
`;

const StyledPlaceholder = styled.div`
  align-items: center;
  color: ${themeCssVariables.font.color.tertiary};
  display: flex;
  flex: 1;
  font-size: ${themeCssVariables.font.size.md};
  justify-content: center;
  padding: ${themeCssVariables.spacing[6]};
  text-align: center;
`;

const StyledSidebarActions = styled.div`
  align-items: center;
  display: flex;
  gap: ${themeCssVariables.spacing[2]};
  justify-content: space-between;
`;

const StyledNewConversationButton = styled.button`
  align-items: center;
  background: none;
  border: 1px solid ${themeCssVariables.border.color.medium};
  border-radius: ${themeCssVariables.border.radius.sm};
  color: ${themeCssVariables.font.color.secondary};
  cursor: pointer;
  display: flex;
  flex-shrink: 0;
  font-family: inherit;
  font-size: ${themeCssVariables.font.size.sm};
  gap: ${themeCssVariables.spacing[1]};
  padding: ${themeCssVariables.spacing[1]} ${themeCssVariables.spacing[2]};

  &:hover {
    background: ${themeCssVariables.background.transparent.lighter};
  }
`;

const StyledPickerTitle = styled.span`
  color: ${themeCssVariables.font.color.secondary};
  font-size: ${themeCssVariables.font.size.sm};
  font-weight: ${themeCssVariables.font.weight.medium};
`;

const StyledMemberItem = styled.button`
  align-items: center;
  background: none;
  border: none;
  border-bottom: 1px solid ${themeCssVariables.border.color.light};
  color: ${themeCssVariables.font.color.primary};
  cursor: pointer;
  display: flex;
  font-family: inherit;
  font-size: ${themeCssVariables.font.size.md};
  gap: ${themeCssVariables.spacing[2]};
  padding: ${themeCssVariables.spacing[2]} ${themeCssVariables.spacing[3]};
  text-align: left;
  width: 100%;

  &:hover {
    background: ${themeCssVariables.background.transparent.lighter};
  }
`;

const StyledHeaderPerson = styled.div`
  align-items: center;
  display: flex;
  gap: ${themeCssVariables.spacing[2]};
  min-width: 0;
`;

const StyledPrivateHint = styled.span`
  color: ${themeCssVariables.font.color.tertiary};
  flex-shrink: 0;
  font-size: ${themeCssVariables.font.size.sm};
`;

const StyledEmptyPicker = styled.div`
  color: ${themeCssVariables.font.color.tertiary};
  font-size: ${themeCssVariables.font.size.sm};
  padding: ${themeCssVariables.spacing[4]};
  text-align: center;
`;

const normalize = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

const PrecaturChatInbox = () => {
  const { threads } = usePrecaturChatInbox({
    queryId: 'precatur-chat-inbox-page',
  });
  const isPrecaturChatDirectEnabled = useIsPrecaturChatDirectEnabled();
  const currentWorkspaceMember = useAtomStateValue(currentWorkspaceMemberState);
  const currentWorkspaceMembers = useAtomStateValue(
    currentWorkspaceMembersState,
  );
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchText, setSearchText] = useState('');
  const [showOnlyMine, setShowOnlyMine] = useState(true);
  const [isPickingMember, setIsPickingMember] = useState(false);

  const workspaceMembersById = useMemo(
    () =>
      new Map(
        currentWorkspaceMembers.map((workspaceMember) => [
          workspaceMember.id,
          workspaceMember,
        ]),
      ),
    [currentWorkspaceMembers],
  );

  const getThreadTitle = (
    thread: Pick<
      PrecaturChatInboxThread,
      'directMemberIds' | 'targetRecordLabel'
    >,
  ) =>
    getPrecaturChatInboxThreadTitle({
      thread,
      currentWorkspaceMemberId: currentWorkspaceMember?.id,
      workspaceMembersById,
    });

  const selectedThreadKey = searchParams.get(SELECTED_THREAD_SEARCH_PARAM);
  const directWithMemberId = searchParams.get(DIRECT_WITH_SEARCH_PARAM);

  // Conversa direta recém-aberta ainda não tem mensagem, então não está na
  // lista: monta a partir da pessoa escolhida
  const newDirectThread = useMemo(() => {
    if (
      !isPrecaturChatDirectEnabled ||
      !isDefined(currentWorkspaceMember) ||
      !isDefined(directWithMemberId) ||
      directWithMemberId === currentWorkspaceMember.id
    ) {
      return null;
    }

    const directTarget = getPrecaturChatDirectThreadTarget(
      currentWorkspaceMember.id,
      directWithMemberId,
    );

    return {
      ...directTarget,
      key: getPrecaturChatThreadKey(directTarget),
    };
  }, [currentWorkspaceMember, directWithMemberId, isPrecaturChatDirectEnabled]);

  const selectedThread:
    | Pick<
        PrecaturChatInboxThread,
        | 'key'
        | 'targetObjectNameSingular'
        | 'targetRecordId'
        | 'directMemberIds'
        | 'targetRecordLabel'
      >
    | undefined =
    threads.find((thread) => thread.key === selectedThreadKey) ??
    (isDefined(newDirectThread) && newDirectThread.key === selectedThreadKey
      ? {
          ...newDirectThread,
          targetRecordLabel: getDirectThreadLabel(
            newDirectThread.directMemberIds,
            workspaceMembersById,
          ),
        }
      : undefined);

  const selectedTitle = isDefined(selectedThread)
    ? getThreadTitle(selectedThread)
    : '';
  const selectedOtherMember = isDefined(selectedThread?.directMemberIds)
    ? workspaceMembersById.get(
        getPrecaturChatDirectOtherMemberId(
          selectedThread.directMemberIds,
          currentWorkspaceMember?.id,
        ),
      )
    : undefined;

  const visibleThreads = threads.filter(
    (thread) =>
      (!showOnlyMine ||
        thread.isParticipant ||
        thread.key === selectedThreadKey) &&
      normalize(getThreadTitle(thread)).includes(normalize(searchText)),
  );

  const pickableMembers = currentWorkspaceMembers
    .filter(
      (workspaceMember) =>
        workspaceMember.id !== currentWorkspaceMember?.id &&
        normalize(getPrecaturChatMemberName(workspaceMember)).includes(
          normalize(searchText),
        ),
    )
    .sort((memberA, memberB) =>
      getPrecaturChatMemberName(memberA).localeCompare(
        getPrecaturChatMemberName(memberB),
        'pt-BR',
      ),
    );

  const handleSelect = (thread: PrecaturChatInboxThread) => {
    setSearchParams({ [SELECTED_THREAD_SEARCH_PARAM]: thread.key });
  };

  const handlePickMember = (workspaceMemberId: string) => {
    if (!isDefined(currentWorkspaceMember)) {
      return;
    }

    const directTarget = getPrecaturChatDirectThreadTarget(
      currentWorkspaceMember.id,
      workspaceMemberId,
    );

    setIsPickingMember(false);
    setSearchText('');
    setSearchParams({
      [SELECTED_THREAD_SEARCH_PARAM]: getPrecaturChatThreadKey(directTarget),
      [DIRECT_WITH_SEARCH_PARAM]: workspaceMemberId,
    });
  };

  return (
    <StyledBody>
      <StyledSidebar>
        <StyledSidebarTop>
          <StyledSearch>
            <IconSearch size={16} />
            <StyledSearchInput
              value={searchText}
              placeholder={
                isPickingMember ? 'Buscar pessoa' : 'Buscar conversa'
              }
              onChange={(event) => setSearchText(event.target.value)}
            />
          </StyledSearch>
          {isPickingMember ? (
            <StyledSidebarActions>
              <StyledPickerTitle>Conversar com</StyledPickerTitle>
              <StyledFilter
                type="button"
                isActive={false}
                onClick={() => {
                  setIsPickingMember(false);
                  setSearchText('');
                }}
              >
                Cancelar
              </StyledFilter>
            </StyledSidebarActions>
          ) : (
            <StyledSidebarActions>
              <StyledFilters>
                <StyledFilter
                  type="button"
                  isActive={showOnlyMine}
                  onClick={() => setShowOnlyMine(true)}
                >
                  Minhas conversas
                </StyledFilter>
                <StyledFilter
                  type="button"
                  isActive={!showOnlyMine}
                  onClick={() => setShowOnlyMine(false)}
                >
                  Todas
                </StyledFilter>
              </StyledFilters>
              {isPrecaturChatDirectEnabled && (
                <StyledNewConversationButton
                  type="button"
                  onClick={() => {
                    setIsPickingMember(true);
                    setSearchText('');
                  }}
                >
                  <IconPlus size={14} />
                  Nova conversa
                </StyledNewConversationButton>
              )}
            </StyledSidebarActions>
          )}
        </StyledSidebarTop>
        <StyledList>
          {isPickingMember ? (
            pickableMembers.length === 0 ? (
              <StyledEmptyPicker>Ninguém encontrado.</StyledEmptyPicker>
            ) : (
              pickableMembers.map((workspaceMember) => (
                <StyledMemberItem
                  key={workspaceMember.id}
                  type="button"
                  onClick={() => handlePickMember(workspaceMember.id)}
                >
                  <Avatar
                    avatarUrl={workspaceMember.avatarUrl}
                    placeholder={getPrecaturChatMemberName(workspaceMember)}
                    placeholderColorSeed={workspaceMember.id}
                    type="rounded"
                    size="md"
                  />
                  {getPrecaturChatMemberName(workspaceMember)}
                </StyledMemberItem>
              ))
            )
          ) : (
            <PrecaturChatInboxList
              threads={visibleThreads}
              selectedThreadKey={selectedThreadKey}
              onSelect={handleSelect}
            />
          )}
        </StyledList>
      </StyledSidebar>
      <StyledConversation>
        {isDefined(selectedThread) ? (
          <>
            <StyledConversationHeader>
              {isDefined(selectedThread.directMemberIds) ? (
                <>
                  <StyledHeaderPerson>
                    <Avatar
                      avatarUrl={selectedOtherMember?.avatarUrl}
                      placeholder={selectedTitle}
                      placeholderColorSeed={
                        selectedOtherMember?.id ?? selectedThread.key
                      }
                      type="rounded"
                      size="md"
                    />
                    <StyledConversationTitle>
                      {selectedTitle}
                    </StyledConversationTitle>
                  </StyledHeaderPerson>
                  <StyledPrivateHint>Só vocês dois veem</StyledPrivateHint>
                </>
              ) : (
                <>
                  <StyledConversationTitle>
                    {selectedTitle}
                  </StyledConversationTitle>
                  <StyledRecordLink
                    to={getAppPath(AppPath.RecordShowPage, {
                      objectNameSingular:
                        selectedThread.targetObjectNameSingular,
                      objectRecordId: selectedThread.targetRecordId,
                    })}
                  >
                    Ver registro
                    <IconExternalLink size={14} />
                  </StyledRecordLink>
                </>
              )}
            </StyledConversationHeader>
            <PrecaturChatThread
              key={selectedThread.key}
              targetObjectNameSingular={selectedThread.targetObjectNameSingular}
              targetRecordId={selectedThread.targetRecordId}
              targetRecordLabel={selectedThread.targetRecordLabel}
              directMemberIds={selectedThread.directMemberIds}
              emptyStateText={
                isDefined(selectedThread.directMemberIds) ? (
                  <>
                    Conversa direta com {selectedTitle}.
                    <br />
                    Só vocês dois veem estas mensagens.
                  </>
                ) : undefined
              }
            />
          </>
        ) : (
          <StyledPlaceholder>
            Escolha uma conversa à esquerda.
            <br />
            {isPrecaturChatDirectEnabled
              ? 'Para falar com uma pessoa, use "Nova conversa". Sobre um registro, abra-o e use a aba Chat.'
              : 'Para começar uma nova, abra o registro e use a aba Chat.'}
          </StyledPlaceholder>
        )}
      </StyledConversation>
    </StyledBody>
  );
};

// Nome guardado na mensagem (aparece em buscas e avisos): as duas pessoas
const getDirectThreadLabel = (
  directMemberIds: [string, string],
  workspaceMembersById: Map<string, PartialWorkspaceMember>,
) =>
  `Conversa direta: ${directMemberIds
    .map((workspaceMemberId) => {
      const workspaceMember = workspaceMembersById.get(workspaceMemberId);

      return isDefined(workspaceMember)
        ? getPrecaturChatMemberName(workspaceMember)
        : '?';
    })
    .join(' e ')}`;

export const PrecaturChatInboxPage = () => {
  const isPrecaturChatEnabled = useIsPrecaturChatEnabled();

  return (
    <PageCardLayout
      header={
        <PageCardHeader
          icon={<IconMessageCircle size={16} />}
          title="Bate-papos"
        />
      }
    >
      <PageTitle title="Bate-papos" />
      {isPrecaturChatEnabled ? (
        <PrecaturChatInbox />
      ) : (
        <StyledPlaceholder>
          O chat ainda não foi ativado neste workspace.
        </StyledPlaceholder>
      )}
    </PageCardLayout>
  );
};
