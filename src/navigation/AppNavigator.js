
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';

import HomeScreen from '../screens/HomeScreen';
import NotesScreen from '../screens/NotesScreen';
import LoginScreen from '../screens/LoginScreen';
import CreateNoteScreen from '../screens/CreateNoteScreen';
import NoteDetailScreen from '../screens/NoteDetailScreen';
import TagsScreen from '../screens/TagsScreen';
import CustomDrawer from './CustomDrawer';

import { colors } from '../theme/colors';

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

function MainDrawer() {
    return (
        <Drawer.Navigator
            drawerContent={(props) => <CustomDrawer {...props} />}
            screenOptions={{
                headerStyle: {
                    backgroundColor: colors.background,
                },
                headerTintColor: colors.text,
                headerShadowVisible: false,
                headerTitleStyle: {
                    fontFamily: 'LilitaOne',
                    fontSize: 24,
                },
                drawerStyle: {
                    backgroundColor: colors.background,
                    width: 280,
                },
            }}
        >
            <Drawer.Screen
                name="Home"
                component={HomeScreen}
            />

            <Drawer.Screen
                name="Notes"
                component={NotesScreen}
            />
        </Drawer.Navigator>
    );
}

export default function AppNavigator({ user }) {
    return (
        <NavigationContainer>
            <Stack.Navigator
                screenOptions={{
                    headerStyle: {
                        backgroundColor: colors.background,
                    },
                    headerTintColor: colors.text,
                    headerShadowVisible: false,
                    headerTitleStyle: {
                        fontFamily: 'LilitaOne',
                        fontSize: 24,
                    },
                }}
            >
                {user ? (
                    <>
                        <Stack.Screen
                            name="Main"
                            component={MainDrawer}
                            options={{ headerShown: false }}
                        />

                        <Stack.Screen
                            name="CreateNote"
                            component={CreateNoteScreen}
                            options={{ title: 'New note' }}
                        />

                        <Stack.Screen
                            name="NoteDetail"
                            component={NoteDetailScreen}
                            options={{ title: 'Note' }}
                        />

                        <Stack.Screen
                            name="Tags"
                            component={TagsScreen}
                            options={{ title: 'Manage tags' }}
                        />
                    </>
                ) : (
                    <Stack.Screen
                        name="Login"
                        component={LoginScreen}
                        options={{ headerShown: false }}
                    />
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}
