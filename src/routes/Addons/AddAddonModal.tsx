// Copyright (C) 2017-2026 Smart code 203358507

import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@stremio/stremio-icons/react';
import { Button, TextInput } from 'stremio/components';
import ModalDialog from 'stremio/components/ModalDialog';
import useToast from 'stremio/common/Toast/useToast';
import { torrentio } from './torrentio';
import styles from './styles.less';

type Props = {
    onAdd: (url: string) => void;
    onClose: () => void;
};

const AddAddonModal = ({ onAdd, onClose }: Props) => {
    const { t } = useTranslation();
    const toast = useToast();
    const inputRef = useRef<HTMLInputElement>(null);
    const [url, setUrl] = useState('');
    const generated = url === torrentio.manifestUrl;

    const submit = () => {
        let transportUrl;
        try {
            transportUrl = new URL(url).toString();
        } catch {
            toast.show({ type: 'error', title: t('ERR_INVALID_LINK'), timeout: 5000 });
            inputRef.current?.focus();
            return;
        }
        onAdd(transportUrl);
    };

    const generateLink = () => {
        setUrl(torrentio.manifestUrl);
        inputRef.current?.focus();
    };

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(url);
            toast.show({ type: 'success', title: t('ADDON_LINK_COPIED'), timeout: 3000 });
        } catch {
            inputRef.current?.select();
            toast.show({ type: 'error', title: t('ADDON_LINK_COPY_FAILED'), timeout: 5000 });
        }
    };

    const buttons = [
        { className: styles['cancel-button'], label: t('BUTTON_CANCEL'), props: { onClick: onClose } },
        { label: t('ADDON_ADD'), props: { onClick: submit } },
    ];

    return (
        <ModalDialog
            className={styles['add-addon-modal-container']}
            title={t('ADD_ADDON')}
            buttons={buttons}
            onCloseRequest={onClose}
        >
            <div className={styles['notice']}>{t('ADD_ADDON_DESCRIPTION')}</div>
            <TextInput
                ref={inputRef}
                className={styles['addon-url-input']}
                type={'text'}
                aria-label={t('PASTE_ADDON_URL')}
                placeholder={t('PASTE_ADDON_URL')}
                autoFocus={true}
                value={url}
                onChange={(event) => setUrl(event.currentTarget.value)}
                onSubmit={submit}
            />
            <div className={styles['addon-preset']}>
                <div>
                    <div className={styles['preset-name']}>{torrentio.name}</div>
                    <div className={styles['preset-host']}>{torrentio.host}</div>
                </div>
                <Button
                    className={styles['link-button']}
                    role={'button'}
                    activateOnSpace={true}
                    onClick={generated ? copyLink : generateLink}
                >
                    <Icon className={styles['icon']} name={'link'} />
                    {generated ? t('COPY') : t('ADDON_GENERATE_LINK')}
                </Button>
            </div>
        </ModalDialog>
    );
};

export default AddAddonModal;
