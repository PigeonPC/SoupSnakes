
import {
    StyleSheet,
    Text,
    View,
    Pressable,
    ScrollView,
    Alert
} from 'react-native';

import {
    NotebookPen,
    CalendarDays,
    Map as MapIcon,
    Images
} from 'lucide-react-native';

import KiwiLogo from '../components/KiwiLogo';

import { colors } from '../theme/colors';

const modules = [
    {
        title: 'Notes',
        color: colors.yellow,
        screen: 'Notes',
        icon: NotebookPen,
    },
    {
        title: 'Calendar',
        color: colors.pink,
        screen: null,
        icon: CalendarDays,
    },
    {
        title: 'Map',
        color: colors.green,
        screen: null,
        icon: MapIcon,
    },
    {
        title: 'Photos',
        color: colors.primary,
        screen: null,
        icon: Images,
    },
];

export default function HomeScreen({ navigation }) {

    function handleNavigation(module) {
        if (!module.screen) {
            Alert.alert(module.title, 'Coming soon');
            return;
        }

        navigation.navigate(module.screen);
    }

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
        >
            <View style={styles.brand}>
                <KiwiLogo width={90} />
                <Text style={styles.title}>SoupSnakes</Text>
            </View>

            <View style={styles.grid}>
                {modules.map((module) => {
                    const Icon = module.icon;

                    return (
                        <View
                            key={module.title}
                            style={styles.cardShadow}
                        >
                            <Pressable
                                style={[
                                    styles.card,
                                    { backgroundColor: module.color }
                                ]}
                                onPress={() => handleNavigation(module)}
                                accessibilityRole="button"
                            >
                                <Icon
                                    size={36}
                                    color={colors.text}
                                    strokeWidth={1.8}
                                />

                                <Text style={styles.cardTitle}>
                                    {module.title}
                                </Text>
                            </Pressable>
                        </View>
                    );
                })}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        padding: 20,
        paddingTop: 16,
        flexGrow: 1,
        justifyContent: 'flex-start',
        gap: 32,
    },
    brand: {
        alignItems: 'center',
        gap: 8,
    },
    title: {
        fontFamily: 'LilitaOne',
        fontSize: 42,
        color: colors.text,
        textAlign: 'center',
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        rowGap: 16,
    },
    cardShadow: {
        width: '48%',
        backgroundColor: colors.border,
        borderRadius: 16,
        paddingRight: 4,
        paddingBottom: 4,
    },
    card: {
        aspectRatio: 1,
        borderWidth: 2,
        borderColor: colors.border,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 12,
        gap: 12,
    },
    cardTitle: {
        fontSize: 21,
        fontWeight: '500',
        color: colors.text,
    },
});
