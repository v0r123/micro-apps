import { useTranslation } from "react-i18next";

export const HomePage: React.FC = () => {
    const { t } = useTranslation('shell');

    return (
        <h1>{t('navigation.home')}</h1>
    )
}