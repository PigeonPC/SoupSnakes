
import {
    StyleSheet,
    Text,
    View,
    Pressable,
    Alert
} from 'react-native';

import { DrawerContentScrollView } from '@react-navigation/drawer';

import {
    House,
    NotebookPen,
    CalendarDays,
    Map as MapIcon,
    Images,
    LogOut,
    X
} from 'lucide-react-native';

import { colors } from '../theme/colors';
import { logout } from '../services/authService';

const menuItems = [
    { title: 'Home', screen: 'Home', icon: House },
    { title: 'Notes', screen: 'Notes', icon: NotebookPen },
    { title: 'Calendar', screen: null, icon: CalendarDays },
    { title: 'Map', screen: null, icon: MapIcon },
    { title: 'Photos', screen: null, icon: Images },
];

export default function CustomDrawer(props) {
    const { navigation, state } = props;
    const activeScreen = state.routes[state.index].name;

    function handleNavigation(item) {
        if (!item.screen) {
            Alert.alert(item.title, 'Coming soon');
            return;
        }

        navigation.navigate(item.screen);
        navigation.closeDrawer();
    }

    async function handleLogout() {
        try {
            await logout();
        } catch (error) {
            Alert.alert('Error', 'Unable to log out.');
        }
    }

    return (
        <DrawerContentScrollView {...props}>
            <View style={styles.container}>

                <View style={styles.header}>
                    <Text style={styles.title}>
                        SoupSnakes
                    </Text>

                    <Pressable
                        style={styles.closeButton}
                        onPress={() => navigation.closeDrawer()}
                        accessibilityRole="button"
                        accessibilityLabel="Close menu"
                    >
                        <X
                            size={24}
                            color={colors.text}
                            strokeWidth={2}
                        />
                    </Pressable>
                </View>

                {menuItems.map((item) => {
                    const isActive = activeScreen === item.screen;
                    const Icon = item.icon;

                    return (
                        <Pressable
                            key={item.title}
                            style={[
                                styles.menuItem,
                                isActive && styles.activeItem
                            ]}
                            onPress={() => handleNavigation(item)}
                            accessibilityRole="button"
                            accessibilityState={{ selected: isActive }}
                        >
                            <Icon
                                size={23}
                                color={colors.text}
                                strokeWidth={2}
                            />

                            <Text style={[
                                styles.label,
                                isActive && styles.activeLabel
                            ]}>
                                {item.title}
                            </Text>
                        </Pressable>
                    );
                })}

                <View style={styles.divider} />

                <Pressable
                    style={styles.menuItem}
                    onPress={handleLogout}
                    accessibilityRole="button"
                >
                    <LogOut
                        size={23}
                        color={colors.text}
                        strokeWidth={2}
                    />

                    <Text style={styles.label}>
                        Log out
                    </Text>
                </Pressable>

            </View>
        </DrawerContentScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 12,
        paddingVertical: 16,
        gap: 6,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
        paddingLeft: 8,
    },
    title: {
        fontFamily: 'LilitaOne',
        fontSize: 30,
        color: colors.text,
    },
    closeButton: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    activeItem: {
        backgroundColor: colors.yellow,
        borderColor: colors.border,
    },
    label: {
        fontSize: 18,
        color: colors.text,
    },
    activeLabel: {
        fontWeight: 'bold',
    },
    divider: {
        height: 1,
        backgroundColor: colors.border,
        opacity: 0.3,
        marginHorizontal: 10,
        marginVertical: 12,
    },
});
