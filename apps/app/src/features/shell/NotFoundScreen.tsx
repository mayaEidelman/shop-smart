import { Button } from '@app/ui';
import { router } from 'expo-router';
import { View } from 'react-native';

import { t } from '@/i18n';

import { PageTitle, Screen } from './Screen';

export default function NotFoundScreen() {
  return (
    <Screen title={t('notFound.title')}>
      <PageTitle title={t('notFound.title')} />
      <View style={{ paddingHorizontal: 16, alignItems: 'flex-start' }}>
        <Button
          label={t('notFound.home')}
          variant="primary"
          height={48}
          fontSize={15}
          onPress={() => router.replace('/')}
        />
      </View>
    </Screen>
  );
}
